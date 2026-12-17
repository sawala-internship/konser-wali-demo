'use client'

import { useSyncExternalStore } from 'react'

import { readOrder, subscribeOrder, type Order } from './order-store'

/** `undefined` berarti belum dibaca, `null` berarti memang tidak ada pesanan. */
export function useOrder(): Order | null | undefined {
  return useSyncExternalStore<Order | null | undefined>(
    subscribeOrder,
    readOrder,
    () => undefined,
  )
}
