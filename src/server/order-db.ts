import type { D1Database } from '@cloudflare/workers-types'

import type { PayOrderError, PayOrderResponse } from '@/features/orders'

/**
 * Mengembalikan stok pesanan yang lewat waktu tahan dan belum dibayar.
 * Harus dijalankan dalam satu `batch()`, supaya stoknya kembali tepat sekali.
 */
export function releaseStatements(db: D1Database, now: number) {
  return [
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
  ]
}

/**
 * Mencatat pembayaran simulasi. Hanya diterima sebelum `hold_until`; pesanan
 * yang sudah lunas tetap dijawab lunas, jadi permintaannya aman diulang.
 */
export async function recordPayment(
  db: D1Database,
  id: string,
  now: number,
): Promise<PayOrderResponse | PayOrderError> {
  const results = await db.batch<{ status: string }>([
    ...releaseStatements(db, now),
    db
      .prepare(
        `UPDATE orders SET status = 'paid' WHERE id = ?1 AND status = 'waiting' AND hold_until > ?2`,
      )
      .bind(id, now),
    db.prepare('SELECT status FROM orders WHERE id = ?1').bind(id),
  ])
  const status = results.at(-1)?.results[0]?.status

  if (status === 'paid') return { id, status }
  return { code: status ? 'ORDER_EXPIRED' : 'ORDER_NOT_FOUND' }
}
