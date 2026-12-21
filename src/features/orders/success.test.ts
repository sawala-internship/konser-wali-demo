import { describe, expect, it } from 'vitest'

import { concerts, type Concert } from '@/features/concerts'

import { buildCalendarFile, getCalendarFileName } from './calendar'
import type { Order } from './order-store'
import { buildWhatsAppShareUrl } from './share'
import { getTickets } from './tickets'

const jakarta = concerts.find((concert) => concert.slug === 'jakarta')!
const bandung = concerts.find((concert) => concert.slug === 'bandung')!

function paidOrder(concert: Concert, selection: Order['selection']): Order {
  return {
    id: `WALI-${concert.date.slice(2).replaceAll('-', '')}-8921`,
    concertSlug: concert.slug,
    selection,
    holdUntil: Date.now() + 15 * 60_000,
    status: 'paid',
    buyerName: 'Rangga Pratama',
  }
}

describe('tiket dari pesanan', () => {
  it.each([
    ['1 tiket', { festival: 1 }, 1],
    ['2 tiket', { festival: 2 }, 2],
    ['4 tiket dua kategori', { festival: 3, 'tribun-vip': 1 }, 4],
  ])('%s punya kode dan QR yang berbeda', (_, selection, count) => {
    const order = paidOrder(jakarta, selection)
    const tickets = getTickets(order, jakarta)
    expect(tickets).toHaveLength(count)
    expect(tickets.map((ticket) => ticket.code)).toEqual(
      Array.from({ length: count }, (__, i) => `${order.id}-${i + 1}`),
    )
    expect(new Set(tickets.map((ticket) => ticket.code)).size).toBe(count)
    expect(tickets.every((ticket) => ticket.total === count)).toBe(true)
    expect(
      tickets.every((ticket) => ticket.holderName === 'Rangga Pratama'),
    ).toBe(true)
  })

  it('memakai nama kategori dari data konser', () => {
    const tickets = getTickets(
      paidOrder(jakarta, { festival: 1, 'tribun-vip': 1 }),
      jakarta,
    )
    expect(tickets.map((ticket) => ticket.categoryName)).toEqual([
      'Festival (Berdiri)',
      'Tribun VIP (Duduk)',
    ])
  })

  it('mengosongkan nama pemegang kalau pesanan tidak punya nama', () => {
    const order = {
      ...paidOrder(jakarta, { festival: 1 }),
      buyerName: undefined,
    }
    expect(getTickets(order, jakarta)[0]?.holderName).toBe('')
  })

  it('tidak membuat tiket untuk kategori yang tidak ada', () => {
    expect(getTickets(paidOrder(jakarta, { vvip: 2 }), jakarta)).toEqual([])
  })
})

describe('file kalender', () => {
  const now = new Date('2026-06-01T03:04:05.000Z')

  it.each([
    [jakarta, '20260614T200000'],
    [bandung, '20260628T200000'],
  ])('mulai dari jam mulai konser di WIB', (concert, start) => {
    const order = paidOrder(concert, { festival: 1 })
    const file = buildCalendarFile(concert, order, now)
    expect(file).toContain(`DTSTART;TZID=Asia/Jakarta:${start}`)
    expect(file).not.toContain('DTEND')
    expect(file).toContain(`DESCRIPTION:Open gate ${concert.gateTime} WIB.`)
    expect(file).toContain(`LOCATION:${concert.venue.name}\\,`)
    expect(file).toContain(`SUMMARY:${concert.title}`)
    expect(file).toContain('DTSTAMP:20260601T030405Z')
    expect(file.split('\r\n')[0]).toBe('BEGIN:VCALENDAR')
  })

  it('tidak berisi kode tiket', () => {
    const order = paidOrder(jakarta, { festival: 2 })
    const file = buildCalendarFile(jakarta, order, now)
    for (const ticket of getTickets(order, jakarta)) {
      expect(file).not.toContain(ticket.code)
    }
  })

  it('nama file memakai kota dan tanggal', () => {
    expect(getCalendarFileName(jakarta)).toBe('jakarta-2026-06-14.ics')
  })
})

describe('bagikan ke WhatsApp', () => {
  const origin = 'https://contoh.test'

  it('hanya berisi info konser dan link halaman konser', () => {
    const url = buildWhatsAppShareUrl(jakarta, origin)
    expect(url.startsWith('https://wa.me/?text=')).toBe(true)
    const text = decodeURIComponent(url.replace('https://wa.me/?text=', ''))
    expect(text).toBe(
      'Aku nonton Wali Live in Jakarta di Tennis Indoor Senayan, Minggu, 14 Jun 2026. Yuk, ikut! https://contoh.test/konser/jakarta',
    )
  })

  it('tidak berisi nomor pesanan, kode tiket, atau QR', () => {
    const order = paidOrder(bandung, { festival: 1 })
    const text = decodeURIComponent(buildWhatsAppShareUrl(bandung, origin))
    expect(text).not.toContain(order.id)
    for (const ticket of getTickets(order, bandung)) {
      expect(text).not.toContain(ticket.code)
    }
    expect(text).not.toMatch(/QR/i)
    expect(text).toContain('28 Jun 2026')
  })
})
