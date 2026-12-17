import type { Concert } from '@/features/concerts'

export const MAX_TICKETS = 4
export const SERVICE_FEE = 15_000
export const HOLD_MINUTES = 15

/** Jumlah tiket per id kategori. */
export type Selection = Record<string, number>

export interface OrderLine {
  categoryId: string
  name: string
  quantity: number
  subtotal: number
}

export function countTickets(selection: Selection) {
  return Object.values(selection).reduce(
    (total, quantity) => total + quantity,
    0,
  )
}

/** Mengubah jumlah satu kategori. Hasilnya tidak pernah negatif atau lewat batas pesanan. */
export function changeQuantity(
  concert: Concert,
  selection: Selection,
  categoryId: string,
  change: 1 | -1,
): Selection {
  const category = concert.categories.find((item) => item.id === categoryId)
  if (!category || category.status === 'sold-out') return selection
  if (change === 1 && countTickets(selection) >= MAX_TICKETS) return selection
  const next = Math.max(0, (selection[categoryId] ?? 0) + change)
  return { ...selection, [categoryId]: next }
}

export function getOrderSummary(concert: Concert, selection: Selection) {
  const lines: OrderLine[] = concert.categories.flatMap((category) => {
    const quantity = selection[category.id] ?? 0
    if (quantity === 0 || category.status === 'sold-out') return []
    return [
      {
        categoryId: category.id,
        name: category.name,
        quantity,
        subtotal: category.price * quantity,
      },
    ]
  })
  const ticketTotal = lines.reduce((total, line) => total + line.subtotal, 0)
  const serviceFee = lines.length > 0 ? SERVICE_FEE : 0
  return { lines, ticketTotal, serviceFee, total: ticketTotal + serviceFee }
}
