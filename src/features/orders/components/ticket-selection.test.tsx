import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { concerts, getConcert, type Concert } from '@/features/concerts'
import { formatRupiah } from '@/lib/format'

import { mockCreateOrder } from '../api-contract'
import { createOrder, readOrder } from '../order-store'
import { getOrderSummary } from '../rules'
import { OrderSummary } from './order-summary'
import { TicketCategories } from './ticket-categories'
import { TicketSelectionProvider } from './ticket-selection'

const push = vi.fn()

/** Pengganti server: jawabannya dari `mockCreateOrder`, jadi ikut kontrak. */
const api = vi.fn((_url: string, init: RequestInit) => {
  const answer = mockCreateOrder(concerts, JSON.parse(String(init.body)))
  const failed = 'code' in answer
  const status = !failed ? 201 : answer.code === 'SOLD_OUT' ? 409 : 400
  return Promise.resolve(Response.json(answer, { status }))
})

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}))

const jakarta = getConcert('jakarta')!
const bandung = getConcert('bandung')!
const surabaya = getConcert('surabaya')!

function renderPage(concert: Concert) {
  const user = userEvent.setup()
  render(
    <TicketSelectionProvider concert={concert}>
      <TicketCategories />
      <OrderSummary />
    </TicketSelectionProvider>,
  )
  const summary = within(
    screen.getByRole('region', { name: 'Ringkasan pilihan' }),
  )
  const plus = (name: string) =>
    screen.getByRole('button', { name: `Tambah tiket ${name}` })
  const minus = (name: string) =>
    screen.getByRole('button', { name: `Kurangi tiket ${name}` })
  const cta = () => screen.getByRole('button', { name: 'Lanjut Bayar' })
  return { user, summary, plus, minus, cta }
}

beforeEach(() => {
  window.sessionStorage.clear()
  push.mockClear()
  api.mockClear()
  vi.stubGlobal('fetch', api)
})

describe('halaman detail: pilih tiket', () => {
  it('belum pilih: tombol lanjut dan tombol kurang nonaktif', () => {
    const { summary, minus, cta } = renderPage(jakarta)
    expect(summary.getByText('Pilih tiketnya dulu, ya.')).toBeInTheDocument()
    expect(summary.getByText('Rp 0')).toBeInTheDocument()
    expect(cta()).toBeDisabled()
    expect(minus('Festival (Berdiri)')).toBeDisabled()
  })

  it('1 tiket: tombol lanjut aktif dan total mengikuti aturan', async () => {
    const { user, summary, plus, cta } = renderPage(jakarta)
    await user.click(plus('Festival (Berdiri)'))
    expect(summary.getByText('1 tiket dipilih')).toBeInTheDocument()
    const { ticketTotal } = getOrderSummary(jakarta, { festival: 1 })
    expect(summary.getByText(formatRupiah(ticketTotal))).toBeInTheDocument()
    expect(cta()).toBeEnabled()
  })

  it('2 Festival: "Total sementara" memakai harga tiket tanpa biaya layanan', async () => {
    const { user, summary, plus } = renderPage(jakarta)
    await user.click(plus('Festival (Berdiri)'))
    await user.click(plus('Festival (Berdiri)'))
    expect(summary.getByText('Total sementara')).toBeInTheDocument()
    expect(summary.getByText('Rp 350.000')).toBeInTheDocument()
    expect(summary.queryByText('Rp 365.000')).not.toBeInTheDocument()
  })

  it('batas 4 dari dua kategori: pesan tampil, tombol tambah nonaktif, fokus pindah', async () => {
    const { user, plus, minus } = renderPage(jakarta)
    for (let i = 0; i < 3; i++) await user.click(plus('Festival (Berdiri)'))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await user.click(plus('Tribun VIP (Duduk)'))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Maksimal 4 tiket per orang, biar yang lain kebagian.',
    )
    expect(plus('Festival (Berdiri)')).toBeDisabled()
    expect(plus('Tribun VIP (Duduk)')).toBeDisabled()
    expect(minus('Tribun VIP (Duduk)')).toHaveFocus()

    await user.click(minus('Festival (Berdiri)'))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(plus('Festival (Berdiri)')).toBeEnabled()
  })

  it('batas 4 dari satu kategori di kota lain', async () => {
    const { user, plus, minus } = renderPage(bandung)
    for (let i = 0; i < 4; i++) await user.click(plus('Festival (Berdiri)'))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(plus('Festival (Berdiri)')).toBeDisabled()
    expect(minus('Festival (Berdiri)')).toHaveFocus()
  })

  it('fokus pindah ke tombol tambah saat jumlah kembali 0', async () => {
    const { user, plus, minus } = renderPage(jakarta)
    await user.click(plus('Festival (Berdiri)'))
    await user.click(minus('Festival (Berdiri)'))
    expect(minus('Festival (Berdiri)')).toBeDisabled()
    expect(plus('Festival (Berdiri)')).toHaveFocus()
  })

  it('kategori sold out tidak punya tombol jumlah dan tetap bertuliskan "Sold out"', () => {
    renderPage(jakarta)
    expect(
      screen.queryByRole('button', { name: /Tribun Reguler/ }),
    ).not.toBeInTheDocument()
    expect(
      screen
        .getByRole('heading', { name: 'Tribun Reguler' })
        .closest('[data-slot="card"]'),
    ).toHaveTextContent('Sold out')
    expect(
      screen.getByText('Yah, kategori ini udah ludes. Cek yang lain, yuk!'),
    ).toBeInTheDocument()
  })

  it('semua kategori habis: bar bawah bertuliskan "Sold out" dan tombol nonaktif', () => {
    const { summary, cta } = renderPage(surabaya)
    expect(screen.queryByRole('button', { name: /Tambah/ })).toBeNull()
    expect(summary.getByText('Sold out')).toBeInTheDocument()
    expect(summary.queryByText('Pilih tiketnya dulu, ya.')).toBeNull()
    expect(cta()).toBeDisabled()
  })

  it('kategori kosong: tampil keterangan kosong dan tombol nonaktif', () => {
    const { cta } = renderPage({ ...jakarta, categories: [] })
    expect(
      screen.getByText('Kategori tiket untuk kota ini belum tersedia.'),
    ).toBeInTheDocument()
    expect(cta()).toBeDisabled()
  })
})

describe('halaman detail: lanjut bayar', () => {
  it('membuat pesanan lalu membuka /pembayaran', async () => {
    const { user, plus, cta } = renderPage(jakarta)
    await user.click(plus('Festival (Berdiri)'))
    await user.click(plus('Festival (Berdiri)'))
    await user.click(cta())

    await waitFor(() => expect(push).toHaveBeenCalledTimes(1))
    expect(push).toHaveBeenCalledWith('/pembayaran')
    expect(readOrder()).toMatchObject({
      concertSlug: 'jakarta',
      selection: { festival: 2 },
      status: 'waiting',
    })
  })

  it('klik dua kali tetap membuat satu pesanan', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    const { user, plus, cta } = renderPage(jakarta)
    await user.click(plus('Festival (Berdiri)'))
    await user.dblClick(cta())
    await waitFor(() => expect(push).toHaveBeenCalledTimes(1))
    expect(api).toHaveBeenCalledTimes(1)
    expect(setItem).toHaveBeenCalledTimes(1)
  })

  it('hanya mengirim kota dan pilihan tiket ke server', async () => {
    const { user, plus, cta } = renderPage(jakarta)
    await user.click(plus('Festival (Berdiri)'))
    await user.click(cta())
    await waitFor(() => expect(push).toHaveBeenCalled())

    expect(api).toHaveBeenCalledWith('/api/orders', expect.anything())
    expect(JSON.parse(String(api.mock.calls[0]?.[1].body))).toEqual({
      concert: 'jakarta',
      tickets: { festival: 1 },
    })
  })

  it('lama tahan mengikuti jawaban server', async () => {
    api.mockResolvedValueOnce(
      Response.json(
        { id: 'WALI-8921', total: 190_000, holdMinutes: 1 },
        { status: 201 },
      ),
    )
    const before = Date.now()
    const { user, plus, cta } = renderPage(jakarta)
    await user.click(plus('Festival (Berdiri)'))
    await user.click(cta())
    await waitFor(() => expect(push).toHaveBeenCalled())

    const holdMs = (readOrder()?.holdUntil ?? 0) - before
    expect(holdMs).toBeGreaterThanOrEqual(60_000)
    expect(holdMs).toBeLessThan(120_000)
  })

  it('server gagal: pesan tampil dan tidak pindah halaman', async () => {
    api.mockResolvedValueOnce(
      new Response('Internal Server Error', { status: 500 }),
    )
    const { user, plus, cta } = renderPage(jakarta)
    await user.click(plus('Festival (Berdiri)'))
    await user.click(cta())

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Pesananmu belum tersimpan. Coba lagi, ya.',
    )
    expect(cta()).toBeEnabled()
    expect(readOrder()).toBeNull()
    expect(push).not.toHaveBeenCalled()
  })

  it('tiket habis di server: pesan tampil dan tidak pindah halaman', async () => {
    api.mockResolvedValueOnce(
      Response.json({ code: 'SOLD_OUT' }, { status: 409 }),
    )
    const { user, plus, cta } = renderPage(jakarta)
    await user.click(plus('Festival (Berdiri)'))
    await user.click(cta())

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Yah, kategori ini udah ludes. Cek yang lain, yuk!',
    )
    expect(cta()).toBeEnabled()
    expect(readOrder()).toBeNull()
    expect(push).not.toHaveBeenCalled()
  })

  it('gagal menyimpan: pesan tampil, pilihan tetap, tidak pindah halaman', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('penuh', 'QuotaExceededError')
    })
    const { user, summary, plus, cta } = renderPage(jakarta)
    await user.click(plus('Festival (Berdiri)'))
    await user.click(cta())

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Pesananmu belum tersimpan. Coba lagi, ya.',
    )
    expect(summary.getByText('1 tiket dipilih')).toBeInTheDocument()
    expect(cta()).toBeEnabled()
    expect(push).not.toHaveBeenCalled()
  })

  it('pesanan lama tidak dipulihkan dan ditimpa saat lanjut bayar', async () => {
    createOrder(bandung, { festival: 1 })
    const { user, summary, plus, cta } = renderPage(jakarta)
    expect(summary.getByText('Pilih tiketnya dulu, ya.')).toBeInTheDocument()

    await user.click(plus('Festival (Berdiri)'))
    await user.click(cta())
    await waitFor(() => expect(push).toHaveBeenCalledTimes(1))
    expect(readOrder()).toMatchObject({
      concertSlug: 'jakarta',
      selection: { festival: 1 },
    })
  })
})
