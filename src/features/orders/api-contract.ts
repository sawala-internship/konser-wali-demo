import type { Concert } from '@/features/concerts'
import { z } from 'zod'

import {
  countTickets,
  getOrderSummary,
  HOLD_MINUTES,
  MAX_TICKETS,
} from './rules'

/**
 * Kontrak API "buat pesanan", disepakati frontend dan backend.
 * Penjelasannya di docs/API.md. Ubah kontraknya dulu, baru kodenya.
 */
export const createOrderRequestSchema = z.strictObject({
  concert: z.string().min(1),
  tickets: z.record(z.string(), z.number().int().min(1)).refine((tickets) => {
    const count = countTickets(tickets)
    return count >= 1 && count <= MAX_TICKETS
  }, `Jumlah tiket harus 1 sampai ${MAX_TICKETS}.`),
})

export const createOrderResponseSchema = z.strictObject({
  id: z.string().startsWith('WALI-'),
  /** Rupiah, sudah termasuk biaya layanan. Dihitung backend. */
  total: z.number().int().positive(),
  holdMinutes: z.number().int().positive(),
  /** Payment deadline in milliseconds, equal to `hold_until` in the database. */
  expiresAt: z.number().int().positive(),
})

export const createOrderErrorSchema = z.strictObject({
  code: z.enum(['SOLD_OUT', 'INVALID_REQUEST']),
})

export const payOrderResponseSchema = z.strictObject({
  id: z.string().startsWith('WALI-'),
  status: z.literal('paid'),
})

export const payOrderErrorSchema = z.strictObject({
  code: z.enum(['ORDER_EXPIRED', 'ORDER_NOT_FOUND']),
})

export type PayOrderResponse = z.infer<typeof payOrderResponseSchema>
export type PayOrderError = z.infer<typeof payOrderErrorSchema>
export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>
export type CreateOrderResponse = z.infer<typeof createOrderResponseSchema>
export type CreateOrderError = z.infer<typeof createOrderErrorSchema>

/** Pengganti backend selama belum siap. Bentuk jawabannya mengikuti kontrak. */
export function mockCreateOrder(
  concerts: Concert[],
  body: unknown,
  now = Date.now(),
): CreateOrderResponse | CreateOrderError {
  const request = createOrderRequestSchema.safeParse(body)
  if (!request.success) return { code: 'INVALID_REQUEST' }

  const { tickets } = request.data
  const concert = concerts.find((item) => item.slug === request.data.concert)
  if (!concert) return { code: 'INVALID_REQUEST' }

  const categories = Object.keys(tickets).map((id) =>
    concert.categories.find((item) => item.id === id),
  )
  if (categories.some((category) => !category)) {
    return { code: 'INVALID_REQUEST' }
  }
  if (
    concert.status === 'sold-out' ||
    categories.some((category) => category?.status === 'sold-out')
  ) {
    return { code: 'SOLD_OUT' }
  }

  return {
    id: 'WALI-8921',
    total: getOrderSummary(concert, tickets).total,
    holdMinutes: HOLD_MINUTES,
    expiresAt: now + HOLD_MINUTES * 60_000,
  }
}
