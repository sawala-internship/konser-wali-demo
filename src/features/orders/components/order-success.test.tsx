import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { concerts, type Concert } from '@/features/concerts'

import {
  createOrder,
  ORDER_STORAGE_KEY,
  payOrder,
  type Order,
} from '../order-store'
import type { Selection } from '../rules'
import { OrderSuccess } from './order-success'

const jakarta = concerts.find((concert) => concert.slug === 'jakarta')!
const bandung = concerts.find((concert) => concert.slug === 'bandung')!

async function seedPaid(concert: Concert, selection: Selection) {
  vi.stubGlobal('fetch', () =>
    Promise.resolve(Response.json({ id: 'WALI-8921', status: 'paid' })),
  )
  createOrder(concert, selection)
  return payOrder('Rangga Pratama', { delay: 0 })
}

function seedRaw(value: string) {
  window.sessionStorage.setItem(ORDER_STORAGE_KEY, value)
}

function qrImages() {
  return screen.queryAllByRole('img', { name: /QR tiket/ })
}

beforeEach(() => window.sessionStorage.clear())

describe('halaman berhasil', () => {
  it.each([
    ['1 tiket', { festival: 1 }, 1],
    ['2 tiket', { festival: 2 }, 2],
    ['4 tiket dua kategori', { festival: 3, 'tribun-vip': 1 }, 4],
  ])(
    'lunas %s: setiap tiket punya kode dan QR sendiri',
    async (_, selection, count) => {
      const order = await seedPaid(jakarta, selection)
      render(<OrderSuccess />)

      expect(
        screen.getByRole('heading', { level: 1, name: 'Yeay, tiketmu aman!' }),
      ).toBeInTheDocument()
      expect(screen.getByText(order.id)).toBeInTheDocument()
      expect(
        screen.getByRole('heading', { name: `E-Ticket Kamu (${count} Tiket)` }),
      ).toBeInTheDocument()

      const images = qrImages()
      expect(images).toHaveLength(count)
      const labels = images.map((image) => image.getAttribute('aria-label'))
      expect(new Set(labels).size).toBe(count)
      for (let n = 1; n <= count; n += 1) {
        expect(screen.getByText(`${order.id}-${n}`)).toBeInTheDocument()
      }
      expect(screen.getAllByText('Rangga Pratama')).toHaveLength(count)
      expect(
        screen.getAllByText(/Wali Live in Jakarta · 14 Jun 2026/),
      ).toHaveLength(count)
    },
  )

  it('menampilkan peringatan QR sebelum QR pertama', async () => {
    await seedPaid(jakarta, { festival: 2 })
    render(<OrderSuccess />)
    const warning = screen.getByRole('note')
    expect(warning).toHaveTextContent(
      'Jangan pamer QR di medsos, ya. Nanti dipakai orang lain.',
    )
    const firstQr = qrImages()[0]!
    expect(
      warning.compareDocumentPosition(firstQr) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('link WhatsApp tidak berisi nomor pesanan atau kode tiket', async () => {
    const order = await seedPaid(bandung, { festival: 1 })
    render(<OrderSuccess />)
    const link = screen.getByRole('link', { name: /Bagikan ke WhatsApp/ })
    const text = decodeURIComponent(link.getAttribute('href') ?? '')
    expect(text).toContain('Wali Live in Bandung')
    expect(text).not.toContain(order.id)
    expect(text).not.toMatch(/QR/i)
  })

  it('panduan hari-H hanya berisi open gate dan jam mulai dari data', async () => {
    await seedPaid(jakarta, { festival: 1 })
    render(<OrderSuccess />)
    expect(
      screen.getByRole('heading', { name: 'Open gate 16.30' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/mulai pukul 20\.00 WIB/)).toBeInTheDocument()
    expect(screen.queryByText(/KTP|gelang/i)).not.toBeInTheDocument()
  })

  it('menyembunyikan baris pemegang kalau nama kosong', () => {
    const order: Order = {
      id: 'WALI-260614-8921',
      concertSlug: 'jakarta',
      selection: { festival: 2 },
      holdUntil: Date.now() + 60_000,
      status: 'paid',
    }
    seedRaw(JSON.stringify(order))
    render(<OrderSuccess />)
    expect(qrImages()).toHaveLength(2)
    expect(screen.queryByText('Pemegang')).not.toBeInTheDocument()
  })
})

describe('tanpa pesanan lunas, tiket tidak tampil', () => {
  it('tanpa pesanan', () => {
    render(<OrderSuccess />)
    expect(screen.getByText('Belum ada pesanan.')).toBeInTheDocument()
    expect(
      screen.getByText('Pilih kota dan tiketmu dulu, ya.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Lihat Jadwal' })).toHaveAttribute(
      'href',
      '/#jadwal',
    )
    expect(qrImages()).toHaveLength(0)
  })

  it('data rusak dianggap tanpa pesanan', () => {
    seedRaw('{rusak')
    render(<OrderSuccess />)
    expect(screen.getByText('Belum ada pesanan.')).toBeInTheDocument()
    expect(qrImages()).toHaveLength(0)
  })

  it('menunggu bayar', () => {
    createOrder(jakarta, { festival: 2 })
    render(<OrderSuccess />)
    expect(screen.getByText('Lagi nunggu pembayaranmu.')).toBeInTheDocument()
    expect(screen.queryByText(/update sendiri/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Lanjut Bayar' })).toHaveAttribute(
      'href',
      '/pembayaran',
    )
    expect(qrImages()).toHaveLength(0)
    expect(screen.queryByText('Pemegang')).not.toBeInTheDocument()
  })

  it('waktu habis', () => {
    createOrder(jakarta, { festival: 2 }, Date.now() - 16 * 60_000)
    render(<OrderSuccess />)
    expect(screen.getByText('Waktunya habis.')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Pilih Tiket Lagi' }),
    ).toHaveAttribute('href', '/konser/jakarta')
    expect(qrImages()).toHaveLength(0)
  })

  it.each([
    [
      'konser tidak dikenal',
      { concertSlug: 'medan', selection: { festival: 1 } },
    ],
    ['kategori tidak ada', { concertSlug: 'jakarta', selection: { vvip: 1 } }],
  ])('gagal: %s', (_, override) => {
    const order: Order = {
      id: 'WALI-260614-8921',
      holdUntil: Date.now() + 60_000,
      status: 'paid',
      buyerName: 'Rangga Pratama',
      ...override,
    }
    seedRaw(JSON.stringify(order))
    render(<OrderSuccess />)
    expect(
      screen.getByText('Tiketmu belum bisa ditampilkan.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Coba buka lagi dari email e-ticket, ya.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Lihat Jadwal' }),
    ).toBeInTheDocument()
    expect(qrImages()).toHaveLength(0)
  })
})
