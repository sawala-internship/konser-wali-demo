import type { D1Database } from '@cloudflare/workers-types'
import { env } from 'cloudflare:workers'

import { getConcert } from '@/features/concerts'
import {
  createOrderRequestSchema,
  getOrderSummary,
  HOLD_MINUTES,
  type CreateOrderError,
  type CreateOrderResponse,
} from '@/features/orders'

const ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

const LOOPBACK_HOSTS = ['localhost', '127.0.0.1', '[::1]']

/**
 * Lama tahan normalnya `HOLD_MINUTES`. Uji cepat 1 menit hanya berlaku kalau
 * server dijalankan dengan opsinya dan dibuka lewat alamat laptop sendiri.
 */
function getHoldMinutes(hostname: string) {
  const localTest =
    env.LOCAL_HOLD_ONE_MINUTE === '1' && LOOPBACK_HOSTS.includes(hostname)
  return localTest ? 1 : HOLD_MINUTES
}

/** Contoh: WALI-260614-7K3M9Q. Bagian acaknya supaya kode orang lain tidak bisa ditebak. */
function createOrderId(date: string) {
  const random = crypto.getRandomValues(new Uint8Array(6))
  const suffix = Array.from(random, (byte) => ID_CHARS[byte % 32]).join('')
  return `WALI-${date.slice(2).replaceAll('-', '')}-${suffix}`
}

/** Mengembalikan stok pesanan yang lewat waktu tahan dan belum dibayar. */
async function releaseExpired(db: D1Database, now: number) {
  await db.batch([
    db
      .prepare(
        `UPDATE ticket_stock SET remaining = remaining + (
           SELECT COALESCE(SUM(order_items.quantity), 0)
           FROM order_items JOIN orders ON orders.id = order_items.order_id
           WHERE orders.status = 'waiting' AND orders.hold_until <= ?1
             AND order_items.concert = ticket_stock.concert
             AND order_items.category = ticket_stock.category)
         WHERE EXISTS (
           SELECT 1 FROM orders WHERE status = 'waiting' AND hold_until <= ?1)`,
      )
      .bind(now),
    db
      .prepare(
        `UPDATE orders SET status = 'expired' WHERE status = 'waiting' AND hold_until <= ?1`,
      )
      .bind(now),
  ])
}

export async function placeOrder(
  body: unknown,
  hostname: string,
  now = Date.now(),
): Promise<CreateOrderResponse | CreateOrderError> {
  const request = createOrderRequestSchema.safeParse(body)
  if (!request.success) return { code: 'INVALID_REQUEST' }

  const { tickets } = request.data
  const concert = getConcert(request.data.concert)
  const known = Object.keys(tickets).every((id) =>
    concert?.categories.some((category) => category.id === id),
  )
  if (!concert || !known) return { code: 'INVALID_REQUEST' }

  const db = env.DB
  await releaseExpired(db, now)

  const id = createOrderId(concert.date)
  const { total } = getOrderSummary(concert, tickets)
  const lines = Object.entries(tickets)
  const holdMinutes = getHoldMinutes(hostname)

  try {
    // batch() adalah satu transaksi: kalau satu baris gagal, semuanya batal.
    await db.batch([
      ...lines.map(([category, quantity]) =>
        db
          .prepare(
            'UPDATE ticket_stock SET remaining = remaining - ?1 WHERE concert = ?2 AND category = ?3',
          )
          .bind(quantity, concert.slug, category),
      ),
      db
        .prepare(
          'INSERT INTO orders (id, total, hold_until, created_at) VALUES (?1, ?2, ?3, ?4)',
        )
        .bind(id, total, now + holdMinutes * 60_000, now),
      ...lines.map(([category, quantity]) =>
        db
          .prepare(
            'INSERT INTO order_items (order_id, concert, category, quantity) VALUES (?1, ?2, ?3, ?4)',
          )
          .bind(id, concert.slug, category, quantity),
      ),
    ])
  } catch (error) {
    if (String(error).includes('CHECK constraint failed: remaining')) {
      return { code: 'SOLD_OUT' }
    }
    throw error
  }

  return { id, total, holdMinutes }
}
