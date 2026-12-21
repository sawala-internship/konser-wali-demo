import type { Concert } from '@/features/concerts'

import type { Order } from './order-store'
import { getOrderSummary } from './rules'

export interface Ticket {
  /** Urutan tiket, mulai dari 1. */
  index: number
  total: number
  categoryName: string
  /** Kode unik per tiket, juga isi QR-nya. */
  code: string
  /** Kosong kalau pesanan tidak menyimpan nama pembeli. */
  holderName: string
}

/** Memecah pesanan menjadi satu tiket untuk setiap kursi yang dibeli. */
export function getTickets(order: Order, concert: Concert): Ticket[] {
  const { lines } = getOrderSummary(concert, order.selection)
  const names = lines.flatMap((line) =>
    Array.from({ length: line.quantity }, () => line.name),
  )
  const holderName = order.buyerName?.trim() ?? ''
  return names.map((categoryName, position) => ({
    index: position + 1,
    total: names.length,
    categoryName,
    code: `${order.id}-${position + 1}`,
    holderName,
  }))
}
