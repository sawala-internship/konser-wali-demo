import type { Concert } from '@/features/concerts'

import type { Order } from './order-store'
import { getOrderSummary } from './rules'

export interface Ticket {
  /** Isi QR. Berbeda untuk setiap tiket. */
  code: string
  category: string
}

export function getTickets(order: Order, concert: Concert): Ticket[] {
  const { lines } = getOrderSummary(concert, order.selection)
  return lines
    .flatMap((line) => Array.from({ length: line.quantity }, () => line.name))
    .map((category, index) => ({
      code: `${order.id}-${String.fromCharCode(65 + index)}`,
      category,
    }))
}

function toCalendarTime(date: string, time: string) {
  return `${date.replaceAll('-', '')}T${time.replace('.', '')}00`
}

/** Berkas kalender (.ics). Jam selesai belum diputuskan panitia, jadi tidak diisi. */
export function getCalendarFile(order: Order, concert: Concert) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Konser Wali Demo//ID',
    'BEGIN:VEVENT',
    `UID:${order.id}@konser-wali-demo`,
    `DTSTAMP:${toCalendarTime(concert.date, concert.gateTime)}Z`,
    `DTSTART;TZID=Asia/Jakarta:${toCalendarTime(concert.date, concert.startTime)}`,
    `SUMMARY:${concert.title} (latihan)`,
    `LOCATION:${concert.venue.name.replaceAll(',', '\\,')}`,
    `DESCRIPTION:Open gate ${concert.gateTime} WIB. Data contoh untuk latihan.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

/** Pesan untuk dibagikan. Tidak menyertakan kode atau QR tiket. */
export function getShareUrl(concert: Concert) {
  const text = `Aku mau nonton ${concert.title} di ${concert.venue.name}. Ikut, yuk!`
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
