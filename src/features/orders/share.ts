import type { Concert } from '@/features/concerts'
import { formatLongDate } from '@/lib/format'

import { successCopy } from './data/success-copy'

/**
 * Link WhatsApp berisi info konser saja. Fungsi ini sengaja tidak menerima
 * pesanan, jadi nomor pesanan, kode tiket, dan QR tidak bisa ikut terkirim.
 */
export function buildWhatsAppShareUrl(concert: Concert, origin: string) {
  const message = successCopy.share.message(
    concert.title,
    concert.venue.name,
    formatLongDate(concert.date),
  )
  const link = `${origin}/konser/${concert.slug}`
  return `https://wa.me/?text=${encodeURIComponent(`${message} ${link}`)}`
}
