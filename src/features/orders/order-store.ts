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

/** Pesannya kode dari kontrak API: `SOLD_OUT` atau `INVALID_REQUEST`. */
export class OrderError extends Error {}

/** Membuat pesanan di server, lalu menyimpannya di tab ini untuk halaman berikutnya. */
export async function requestOrder(
  concert: { slug: string },
  selection: Selection,
) {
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
  const order: Order = {
    id,
    concertSlug: concert.slug,
    selection,
    holdUntil: expiresAt,
    status: 'waiting',
  }
  save(order)
  return order
}

export class PaymentError extends Error {}

let pending: { id: string; promise: Promise<Order> } | null = null

/** Meminta server mencatat pembayaran. Hanya kode pesanan yang dikirim. */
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
  // Pembeli bisa kembali dan membuat pesanan lain sebelum jawabannya datang.
  // Jawaban untuk pesanan lama tidak boleh mengubah pesanan yang baru.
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
      // Jaringan atau server gagal sama dengan belum terbayar: boleh dicoba lagi.
      throw error instanceof PaymentError ? error : new PaymentError('declined')
    },
  )
  pending = { id: order.id, promise }
  // Baru dilepas setelah server menjawab, supaya klik ulang tidak mengirim dua kali.
  // Hanya kunci milik sendiri, bukan milik pesanan yang lebih baru.
  const done = () => {
    if (pending?.promise === promise) pending = null
  }
  promise.then(done, done)
  return promise
}
