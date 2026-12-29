import { expect, test } from '@playwright/test'

import {
  createOrderErrorSchema,
  createOrderResponseSchema,
} from '@/features/orders/api-contract'

import { query } from './fixtures/db'

/** Demo stock of Jakarta Tribun VIP in `migrations/0001_orders.sql`. */
const VIP_STOCK = 20

/** The server with the one minute hold option, see `playwright.config.ts`. */
const SHORT_HOLD_URL = 'http://127.0.0.1:3101/api/orders'

const holdMs = (id: string) =>
  `SELECT hold_until - created_at AS ms FROM orders WHERE id = '${id}'`

test.describe('POST /api/orders', () => {
  test('accepts an order per the contract and computes its total', async ({
    request,
  }) => {
    const response = await request.post('/api/orders', {
      data: { concert: 'jakarta', tickets: { festival: 2 } },
    })
    expect(response.status()).toBe(201)
    const order = createOrderResponseSchema.parse(await response.json())
    expect(order).toMatchObject({ total: 365_000, holdMinutes: 15 })
  })

  for (const [name, data] of [
    ['more than 4 tickets', { concert: 'jakarta', tickets: { festival: 5 } }],
    ['no tickets', { concert: 'jakarta', tickets: {} }],
    ['an unknown city', { concert: 'medan', tickets: { festival: 1 } }],
    ['an unknown category', { concert: 'jakarta', tickets: { vvip: 1 } }],
    ['a body that is not JSON', '{broken'],
  ] as const) {
    test(`rejects ${name}`, async ({ request }) => {
      const response = await request.post('/api/orders', {
        data,
        headers: { 'content-type': 'application/json' },
      })
      expect(response.status()).toBe(400)
      expect(await response.json()).toEqual({ code: 'INVALID_REQUEST' })
    })
  }

  test('answers SOLD_OUT for a sold out category', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { concert: 'surabaya', tickets: { festival: 1 } },
    })
    expect(response.status()).toBe(409)
    expect(createOrderErrorSchema.parse(await response.json()).code).toBe(
      'SOLD_OUT',
    )
  })

  test('twenty concurrent buyers cannot oversell', async ({ request }) => {
    const data = { concert: 'jakarta', tickets: { 'tribun-vip': 2 } }
    const responses = await Promise.all(
      Array.from({ length: 20 }, () => request.post('/api/orders', { data })),
    )
    const accepted = responses.filter((item) => item.status() === 201).length
    const refused = responses.filter((item) => item.status() === 409).length
    expect(accepted + refused).toBe(20)
    expect(accepted * 2).toBe(VIP_STOCK)
    expect((await request.post('/api/orders', { data })).status()).toBe(409)

    // Move the deadline in the database, so the test does not wait.
    const first = responses.find((item) => item.status() === 201)
    const { id } = createOrderResponseSchema.parse(await first?.json())
    expect(query(holdMs(id))).toEqual([{ ms: 900_000 }])

    // Not lapsed yet: the stock is still held.
    query(`UPDATE orders SET hold_until = ${Date.now() + 30_000}
           WHERE id = '${id}'`)
    expect((await request.post('/api/orders', { data })).status()).toBe(409)

    // Lapsed: the two tickets come back exactly once.
    query(`UPDATE orders SET hold_until = ${Date.now()} WHERE id = '${id}'`)
    const retries = await Promise.all(
      Array.from({ length: 5 }, () => request.post('/api/orders', { data })),
    )
    expect(retries.map((item) => item.status()).sort()).toEqual([
      201, 409, 409, 409, 409,
    ])
    expect((await request.post('/api/orders', { data })).status()).toBe(409)
  })

  const oneTicket = { concert: 'jakarta', tickets: { festival: 1 } }

  test('the local test option holds tickets for 1 minute', async ({
    request,
  }) => {
    const response = await request.post(SHORT_HOLD_URL, { data: oneTicket })
    const order = createOrderResponseSchema.parse(await response.json())
    expect(order.holdMinutes).toBe(1)
    expect(query(holdMs(order.id), '-1m')).toEqual([{ ms: 60_000 }])
  })

  test('the test option is ignored on a non loopback host', async ({
    request,
  }) => {
    const response = await request.post(SHORT_HOLD_URL, {
      data: oneTicket,
      headers: { host: 'konser-wali-demo.example' },
    })
    const order = createOrderResponseSchema.parse(await response.json())
    expect(order.holdMinutes).toBe(15)
  })

  test('the buyer cannot choose the hold duration', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { ...oneTicket, holdMinutes: 1 },
    })
    expect(response.status()).toBe(400)
  })

  test('a failed mixed order leaves other category stock unchanged', async ({
    request,
  }) => {
    const order = async (tickets: Record<string, number>) =>
      (
        await request.post('/api/orders', {
          data: { concert: 'bandung', tickets },
        })
      ).status()

    // Bandung has 20 Festival and 0 Tribun VIP. If a mixed order also took
    // Festival stock, these six attempts would use it all up.
    for (let i = 0; i < 6; i++) {
      expect(await order({ festival: 3, 'tribun-vip': 1 })).toBe(409)
    }
    // 16, not 20: the "Lanjut Bayar" browser test also buys Bandung Festival.
    for (let i = 0; i < 4; i++) {
      expect(await order({ festival: 4 })).toBe(201)
    }
  })
})
