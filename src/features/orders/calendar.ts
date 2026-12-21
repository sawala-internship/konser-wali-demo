import type { Concert } from '@/features/concerts'

import { successCopy } from './data/success-copy'
import type { Order } from './order-store'

/** Ketiga kota tur berada di WIB. */
const TIME_ZONE = 'Asia/Jakarta'

/** Teks iCalendar perlu koma, titik koma, dan garis miring terbalik di-escape. */
function escapeText(value: string) {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\n', '\\n')
}

/** "2026-06-14" dan "20.00" menjadi "20260614T200000". */
function toLocalDateTime(date: string, time: string) {
  const [hour = '00', minute = '00'] = time.split('.')
  return `${date.replaceAll('-', '')}T${hour.padStart(2, '0')}${minute.padStart(2, '0')}00`
}

function toUtcStamp(now: Date) {
  return now
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
}

/**
 * File kalender untuk satu konser. Mulai dari jam mulai, tanpa jam selesai,
 * dan jam open gate disebut di deskripsi. Tidak berisi kode tiket.
 */
export function buildCalendarFile(
  concert: Concert,
  order: Pick<Order, 'id'>,
  now = new Date(),
) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wali Live//Studi Kasus Latihan//ID',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${order.id}@wali-live`,
    `DTSTAMP:${toUtcStamp(now)}`,
    `DTSTART;TZID=${TIME_ZONE}:${toLocalDateTime(concert.date, concert.startTime)}`,
    `SUMMARY:${escapeText(concert.title)}`,
    `LOCATION:${escapeText(`${concert.venue.name}, ${concert.venue.address}`)}`,
    `DESCRIPTION:${escapeText(successCopy.calendar.description(concert.gateTime, concert.startTime))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `${lines.join('\r\n')}\r\n`
}

export function getCalendarFileName(concert: Concert) {
  return `${concert.slug}-${concert.date}.ics`
}
