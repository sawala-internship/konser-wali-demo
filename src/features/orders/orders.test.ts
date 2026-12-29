import { beforeEach, describe, expect, it, vi } from 'vitest'

import { concerts } from '@/features/concerts'

import { buyerSchema, getAge, type BuyerValues } from './buyer.schema'
import { createOrder, payOrder, readOrder, requestOrder } from './order-store'
import { changeQuantity, getOrderSummary } from './rules'

const jakarta = concerts[0]!

beforeEach(() => window.sessionStorage.clear())

describe('ticket rules', () => {
  it('computes the total as in the design', () => {
    const summary = getOrderSummary(jakarta, { festival: 2 })
    expect(summary.ticketTotal).toBe(350_000)
    expect(summary.total).toBe(365_000)
  })

  it('stops at 4 tickets across all categories', () => {
    const full = { festival: 3, 'tribun-vip': 1 }
    expect(changeQuantity(jakarta, full, 'festival', 1)).toBe(full)
  })

  it('refuses a sold out category and a negative quantity', () => {
    expect(changeQuantity(jakarta, {}, 'tribun-reguler', 1)).toEqual({})
    expect(changeQuantity(jakarta, {}, 'festival', -1)).toEqual({ festival: 0 })
  })
})

describe('buyer data', () => {
  const adult: BuyerValues = {
    name: 'Rangga Pratama',
    email: 'rangga@example.com',
    whatsapp: '081234567890',
    birthDate: '1995-01-01',
    parentConsent: false,
    parentContact: '',
    paymentMethod: 'qris',
    terms: true,
  }

  it('accepts an adult buyer without parental consent', () => {
    expect(buyerSchema.safeParse(adult).success).toBe(true)
  })

  it('requires parental consent and contact under 18', () => {
    const birthDate = `${new Date().getFullYear() - 15}-01-01`
    const result = buyerSchema.safeParse({ ...adult, birthDate })
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([
      'parentConsent',
      'parentContact',
    ])
  })

  it('computes age before and after the birthday', () => {
    expect(getAge('2008-12-19', new Date(2026, 11, 18))).toBe(17)
    expect(getAge('2008-12-18', new Date(2026, 11, 18))).toBe(18)
  })
})

describe('payment', () => {
  const answer = vi.fn<typeof fetch>()
  beforeEach(() => {
    answer.mockReset()
    answer.mockImplementation(async () =>
      Response.json({ id: 'WALI-8921', status: 'paid' }),
    )
    vi.stubGlobal('fetch', answer)
  })

  it('marks the order paid only when the server accepts', async () => {
    const order = createOrder(jakarta, { festival: 1 })
    answer.mockResolvedValueOnce(
      Response.json({ code: 'ORDER_EXPIRED' }, { status: 409 }),
    )
    await expect(payOrder('Rangga', { delay: 1 })).rejects.toThrow('expired')
    answer.mockRejectedValueOnce(new TypeError('offline'))
    await expect(payOrder('Rangga', { delay: 1 })).rejects.toThrow('declined')
    expect(readOrder()?.status).toBe('waiting')

    await payOrder('Rangga', { delay: 1 })
    expect(readOrder()?.status).toBe('paid')
    // The buyer's name is not sent.
    expect(answer).toHaveBeenLastCalledWith(`/api/orders/${order.id}/pay`, {
      method: 'POST',
    })
  })

  it.each([
    ['successful', 200, { id: 'WALI-8921', status: 'paid' }],
    ['rejected', 409, { code: 'ORDER_EXPIRED' }],
  ])(
    'a late %s reply for order A leaves order B alone',
    async (_, httpStatus, body) => {
      const replies: ((response: Response) => void)[] = []
      answer.mockImplementation(
        () => new Promise((resolve) => replies.push(resolve)),
      )

      createOrder(jakarta, { festival: 1 }, Date.now() - 1)
      const payA = payOrder('Rangga', { delay: 0 })
      const resultA = payA.catch((error: Error) => error.message)
      await vi.waitFor(() => expect(replies).toHaveLength(1))

      const orderB = createOrder(jakarta, { festival: 2 })
      const payB = payOrder('Rangga', { delay: 0 })
      await vi.waitFor(() => expect(replies).toHaveLength(2))

      replies[0]!(Response.json(body, { status: httpStatus }))
      expect(await resultA).toBe('superseded')
      expect(readOrder()).toEqual(orderB)
      // B's lock is still held: another click sends no new request.
      expect(payOrder('Rangga', { delay: 0 })).toBe(payB)

      replies[1]!(Response.json({ id: 'WALI-8921', status: 'paid' }))
      await payB
      expect(readOrder()).toMatchObject({ id: orderB.id, status: 'paid' })
    },
  )

  it('does not charge twice on a double click', async () => {
    createOrder(jakarta, { festival: 2 })
    const first = payOrder('Rangga', { delay: 1 })
    const second = payOrder('Rangga', { delay: 1 })
    expect(second).toBe(first)
    await first
    expect(answer).toHaveBeenCalledTimes(1)
    expect(readOrder()?.status).toBe('paid')
  })

  it('stays unpaid after a failure and is refused after the deadline', async () => {
    createOrder(jakarta, { festival: 1 })
    await expect(payOrder('Rangga', { fail: true, delay: 1 })).rejects.toThrow(
      'declined',
    )
    expect(readOrder()?.status).toBe('waiting')
    createOrder(jakarta, { festival: 1 }, Date.now() - 16 * 60_000)
    await expect(payOrder('Rangga', { delay: 1 })).rejects.toThrow('expired')
  })
})

describe('creating an order when the tab cannot save it', () => {
  const answer = vi.fn<typeof fetch>()
  let holdFor = 0
  let sent = 0

  beforeEach(() => {
    holdFor = 900_000
    sent = 0
    answer.mockReset()
    answer.mockImplementation(async () => {
      sent += 1
      return Response.json(
        {
          id: `WALI-${sent}`,
          total: 190_000,
          holdMinutes: 15,
          expiresAt: Date.now() + holdFor,
        },
        { status: 201 },
      )
    })
    vi.stubGlobal('fetch', answer)
  })

  const breakStorage = () =>
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })

  it('saves the accepted order on retry instead of sending it again', async () => {
    const storage = breakStorage()
    await expect(requestOrder(jakarta, { festival: 1 })).rejects.toThrow('full')
    await expect(requestOrder(jakarta, { festival: 1 })).rejects.toThrow('full')
    storage.mockRestore()

    const order = await requestOrder(jakarta, { festival: 1 })
    expect(answer).toHaveBeenCalledTimes(1)
    expect(order.id).toBe('WALI-1')
    expect(readOrder()).toEqual(order)

    // Once saved, ordering the same tickets again is a new order.
    expect((await requestOrder(jakarta, { festival: 1 })).id).toBe('WALI-2')
  })

  it('sends a new order when the tickets differ', async () => {
    const storage = breakStorage()
    await expect(requestOrder(jakarta, { festival: 2 })).rejects.toThrow('full')
    storage.mockRestore()

    expect((await requestOrder(jakarta, { festival: 3 })).id).toBe('WALI-2')
    // The first one is still held, so it is not sent a second time.
    expect((await requestOrder(jakarta, { festival: 2 })).id).toBe('WALI-1')
    expect(answer).toHaveBeenCalledTimes(2)
  })

  it('sends a new order when the unsaved hold has lapsed', async () => {
    holdFor = 0
    const storage = breakStorage()
    await expect(requestOrder(jakarta, { festival: 4 })).rejects.toThrow('full')
    storage.mockRestore()

    expect((await requestOrder(jakarta, { festival: 4 })).id).toBe('WALI-2')
  })
})
