import { env } from 'cloudflare:workers'

import { getConcert } from '@/features/concerts'
import {
  createOrderRequestSchema,
  getOrderSummary,
  HOLD_MINUTES,
  type CreateOrderError,
  type CreateOrderResponse,
} from '@/features/orders'
import { recordPayment, releaseStatements } from './order-db'

const ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

const LOOPBACK_HOSTS = ['localhost', '127.0.0.1', '[::1]']

/**
 * The hold is normally `HOLD_MINUTES`. The one minute quick test applies only when
 * the server is started with its option and reached through a loopback address.
 */
function getHoldMinutes(hostname: string) {
  const localTest =
    env.LOCAL_HOLD_ONE_MINUTE === '1' && LOOPBACK_HOSTS.includes(hostname)
  return localTest ? 1 : HOLD_MINUTES
}

/** Example: WALI-260614-7K3M9Q. The random part keeps other buyers' IDs unguessable. */
function createOrderId(date: string) {
  const random = crypto.getRandomValues(new Uint8Array(6))
  const suffix = Array.from(random, (byte) => ID_CHARS[byte % 32]).join('')
  return `WALI-${date.slice(2).replaceAll('-', '')}-${suffix}`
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
  await db.batch(releaseStatements(db, now))

  const id = createOrderId(concert.date)
  const { total } = getOrderSummary(concert, tickets)
  const lines = Object.entries(tickets)
  const holdMinutes = getHoldMinutes(hostname)
  const expiresAt = now + holdMinutes * 60_000

  try {
    // batch() is one transaction: if one statement fails, all are rolled back.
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
        .bind(id, total, expiresAt, now),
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

  return { id, total, holdMinutes, expiresAt }
}

export function payOrder(id: string, now = Date.now()) {
  return recordPayment(env.DB, id, now)
}
