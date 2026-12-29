import { z } from 'zod'

import {
  createOrderErrorSchema,
  createOrderResponseSchema,
  payOrderErrorSchema,
  payOrderResponseSchema,
} from './api-contract'
import { HOLD_MINUTES, type Selection } from './rules'

/** Kunci pesanan di `sessionStorage`. Diekspor untuk fixture tes. */
export const ORDER_STORAGE_KEY = 'konser-wali-demo:order:v1'

const orderSchema = z.object({
  id: z.string(),
  concertSlug: z.string(),
  selection: z.record(z.string(), z.number().int().min(0)),
  /** Waktu tiket dilepas, dalam milidetik. */
  holdUntil: z.number(),
  status: z.enum(['waiting', 'paid']),
  /** Hanya nama yang disimpan. Data pembeli lain tidak keluar dari form. */
  buyerName: z.string().optional(),
})

export type Order = z.infer<typeof orderSchema>

let cachedText: string | null = null
let cachedOrder: Order | null = null
const listeners = new Set<() => void>()

/** Pesanan contoh di tab ini. Bukan pesanan sungguhan dan tidak dikirim ke mana pun. */
export function readOrder(): Order | null {
  const text = window.sessionStorage.getItem(ORDER_STORAGE_KEY)
  if (text === cachedText) return cachedOrder
  cachedText = text
  cachedOrder = null
  if (text) {
    try {
      cachedOrder = orderSchema.parse(JSON.parse(text))
    } catch {
      window.sessionStorage.removeItem(ORDER_STORAGE_KEY)
      cachedText = null
    }
  }
  return cachedOrder
}

function save(order: Order) {
  window.sessionStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order))
  listeners.forEach((listener) => listener())
}

export function subscribeOrder(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function createOrder(
  concert: { slug: string; date: string },
  selection: Selection,
  now = Date.now(),
) {
  const datePart = concert.date.slice(2).replaceAll('-', '')
  const order: Order = {
    id: `WALI-${datePart}-${String(now % 10_000).padStart(4, '0')}`,
    concertSlug: concert.slug,
    selection,
    holdUntil: now + HOLD_MINUTES * 60_000,
    status: 'waiting',
  }
  save(order)
  return order
}

/** The message is the API contract code: `SOLD_OUT` or `INVALID_REQUEST`. */
export class OrderError extends Error {}

/**
 * Orders the server accepted that this tab has not saved yet, by city and
 * tickets. A retry saves the same order instead of holding more tickets.
 * Memory only, so a reload forgets them.
 */
const unsaved = new Map<string, Order>()

/** Creates the order on the server, then keeps it in this tab for the next pages. */
export async function requestOrder(
  concert: { slug: string },
  selection: Selection,
) {
  const key = JSON.stringify([concert.slug, Object.entries(selection).sort()])
  let order = unsaved.get(key)
  if (!order || Date.now() >= order.holdUntil) {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ concert: concert.slug, tickets: selection }),
    })
    const body: unknown = await response.json()
    if (!response.ok) {
      throw new OrderError(createOrderErrorSchema.parse(body).code)
    }
    const { id, expiresAt } = createOrderResponseSchema.parse(body)
    order = {
      id,
      concertSlug: concert.slug,
      selection,
      holdUntil: expiresAt,
      status: 'waiting',
    }
    unsaved.set(key, order)
  }
  save(order)
  unsaved.delete(key)
  return order
}

export class PaymentError extends Error {}

let pending: { id: string; promise: Promise<Order> } | null = null

/** Asks the server to record the payment. Only the order ID is sent. */
async function recordPayment(id: string) {
  const response = await fetch(`/api/orders/${encodeURIComponent(id)}/pay`, {
    method: 'POST',
  })
  const body: unknown = await response.json()
  if (response.ok) return payOrderResponseSchema.parse(body)
  const { code } = payOrderErrorSchema.parse(body)
  throw new PaymentError(code === 'ORDER_EXPIRED' ? 'expired' : 'declined')
}

/**
 * Simulasi pembayaran. Klik berkali-kali untuk pesanan yang sama memakai
 * proses yang sama, jadi tagihannya tidak pernah ganda.
 */
export function payOrder(
  buyerName: string,
  { fail = false, delay = 1200 }: { fail?: boolean; delay?: number } = {},
): Promise<Order> {
  const order = readOrder()
  if (!order) return Promise.reject(new PaymentError('order-missing'))
  if (order.status === 'paid') return Promise.resolve(order)
  if (pending?.id === order.id) return pending.promise

  const attempt = new Promise<void>((resolve, reject) => {
    setTimeout(() => {
      if (Date.now() >= order.holdUntil) {
        reject(new PaymentError('expired'))
      } else if (fail) {
        reject(new PaymentError('declined'))
      } else {
        recordPayment(order.id).then(() => resolve(), reject)
      }
    }, delay)
  })
  // The buyer can go back and create another order before the reply arrives.
  // A reply for the old order must not change the new one.
  const assertStillCurrent = () => {
    if (readOrder()?.id !== order.id) throw new PaymentError('superseded')
  }
  const promise = attempt.then(
    () => {
      assertStillCurrent()
      const paid: Order = { ...order, status: 'paid', buyerName }
      save(paid)
      return paid
    },
    (error: unknown) => {
      assertStillCurrent()
      // A network or server failure means not paid yet: it can be retried.
      throw error instanceof PaymentError ? error : new PaymentError('declined')
    },
  )
  pending = { id: order.id, promise }
  // Released only after the server replies, so another click does not send twice.
  // Release only our own lock, never the one of a newer order.
  const done = () => {
    if (pending?.promise === promise) pending = null
  }
  promise.then(done, done)
  return promise
}
