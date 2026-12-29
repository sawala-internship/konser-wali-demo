import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getConcert } from '@/features/concerts'

import * as store from '../order-store'
import { PaymentPage } from './payment-page'

const replace = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn(), prefetch: vi.fn() }),
}))

const jakarta = getConcert('jakarta')!

beforeEach(() => {
  window.sessionStorage.clear()
  replace.mockReset()
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })
  Element.prototype.scrollIntoView = vi.fn()
  vi.stubGlobal('fetch', () =>
    Promise.resolve(Response.json({ id: 'WALI-8921', status: 'paid' })),
  )
  // Radix RadioGroup measures elements and jsdom has no ResizeObserver.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Nama lengkap'), 'Rangga Pratama')
  await user.type(screen.getByLabelText('Email'), 'rangga@example.com')
  await user.type(screen.getByLabelText('Nomor WhatsApp'), '081234567890')
  await user.type(screen.getByLabelText('Tanggal lahir'), '1995-01-01')
  await user.click(screen.getByLabelText(/Saya setuju/))
}

describe('payment page', () => {
  it('asks to choose tickets when there is no order', () => {
    render(<PaymentPage simulateFailure={false} />)
    expect(screen.getByText('Belum ada pesanan.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Lihat Jadwal' })).toHaveAttribute(
      'href',
      '/#jadwal',
    )
  })

  it('shows the expired card for a lapsed order', () => {
    store.createOrder(jakarta, { festival: 2 }, Date.now() - 16 * 60_000)
    render(<PaymentPage simulateFailure={false} />)
    expect(screen.getByText('Waktunya habis.')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Pilih Tiket Lagi' }),
    ).toHaveAttribute('href', '/konser/jakarta')
    expect(screen.queryByText(/Tiketmu kami tahan/)).not.toBeInTheDocument()
  })

  it('sends a paid order to the success page', async () => {
    store.createOrder(jakarta, { festival: 2 })
    await store.payOrder('Rangga', { delay: 0 })
    render(<PaymentPage simulateFailure={false} />)
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/berhasil'))
  })

  it('shows the same total in the summary and the pay bar', () => {
    store.createOrder(jakarta, { festival: 2 })
    render(<PaymentPage simulateFailure={false} />)
    expect(screen.getAllByText('Rp 365.000')).toHaveLength(2)
    expect(
      screen.getAllByText(
        (_, element) =>
          element?.tagName === 'P' &&
          /^Tiketmu kami tahan 1[45]:\d\d lagi\.$/.test(element.textContent),
      ),
    ).not.toHaveLength(0)
  })

  it('shows a message under each invalid field', async () => {
    const user = userEvent.setup()
    store.createOrder(jakarta, { festival: 2 })
    render(<PaymentPage simulateFailure={false} />)
    await user.type(screen.getByLabelText('Email'), 'rangga@')
    await user.click(screen.getByRole('button', { name: 'Bayar Sekarang' }))
    expect(
      await screen.findByText('Emailnya kayaknya ada yang typo, cek lagi ya.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Namanya minimal 3 karakter, ya.')).toBeVisible()
    expect(screen.getByLabelText('Email')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
  })

  it('asks for parental consent under 18 and clears it again', async () => {
    const user = userEvent.setup()
    store.createOrder(jakarta, { festival: 2 })
    render(<PaymentPage simulateFailure={false} />)
    const birthDate = screen.getByLabelText('Tanggal lahir')
    const year = new Date().getFullYear()

    await user.type(birthDate, `${year - 15}-01-01`)
    expect(screen.getByText('Persetujuan orang tua')).toBeInTheDocument()
    await user.click(screen.getByLabelText(/Orang tua\/wali menyetujui/))
    await user.type(
      screen.getByLabelText('Nomor WhatsApp orang tua / wali'),
      '081111111111',
    )

    await user.clear(birthDate)
    await user.type(birthDate, `${year - 20}-01-01`)
    expect(screen.queryByText('Persetujuan orang tua')).not.toBeInTheDocument()

    await user.clear(birthDate)
    await user.type(birthDate, `${year - 15}-01-01`)
    expect(screen.getByLabelText(/Orang tua\/wali menyetujui/)).toHaveAttribute(
      'data-state',
      'unchecked',
    )
    expect(
      screen.getByLabelText('Nomor WhatsApp orang tua / wali'),
    ).toHaveValue('')
  })

  it('does not charge twice when the pay button is double clicked', async () => {
    const user = userEvent.setup()
    const pay = vi.spyOn(store, 'payOrder')
    store.createOrder(jakarta, { festival: 2 })
    render(<PaymentPage simulateFailure={true} />)
    await fillValid(user)

    const button = screen.getByRole('button', { name: 'Bayar Sekarang' })
    await user.dblClick(button)

    expect(await screen.findByText('Lagi nunggu pembayaranmu.')).toBeVisible()
    expect(button).toBeDisabled()
    const results = pay.mock.results.map((result) => result.value)
    expect(new Set(results).size).toBe(1)
  })

  it('a late reply for order A does not redirect order B', async () => {
    let reply: ((response: Response) => void) | undefined
    vi.stubGlobal(
      'fetch',
      () => new Promise<Response>((resolve) => (reply = resolve)),
    )
    const user = userEvent.setup()
    store.createOrder(jakarta, { festival: 2 }, Date.now() - 1)
    const pageA = render(<PaymentPage simulateFailure={false} />)
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: 'Bayar Sekarang' }))
    await waitFor(() => expect(reply).toBeDefined(), { timeout: 3000 })

    // The buyer goes back and creates order B before A is answered.
    pageA.unmount()
    const orderB = store.createOrder(jakarta, { festival: 1 })
    render(<PaymentPage simulateFailure={false} />)
    await act(async () => {
      reply!(Response.json({ id: 'WALI-8921', status: 'paid' }))
    })

    expect(store.readOrder()).toEqual(orderB)
    expect(replace).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Bayar Sekarang' })).toBeEnabled()
  })

  it('keeps the form values when payment fails', async () => {
    const user = userEvent.setup()
    store.createOrder(jakarta, { festival: 2 })
    render(<PaymentPage simulateFailure={true} />)
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: 'Bayar Sekarang' }))

    const alert = await screen.findByText(
      'Pembayarannya belum berhasil.',
      {},
      { timeout: 3000 },
    )
    expect(alert).toHaveFocus()
    expect(screen.getByLabelText('Nama lengkap')).toHaveValue('Rangga Pratama')
    expect(screen.getByLabelText(/Saya setuju/)).toHaveAttribute(
      'data-state',
      'checked',
    )

    const card = alert.closest('[data-slot=card]') as HTMLElement
    await user.click(within(card).getByRole('button', { name: 'Ganti Metode' }))
    expect(screen.getByRole('radio', { name: 'QRIS' })).toHaveFocus()
  })
})
