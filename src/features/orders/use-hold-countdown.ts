'use client'

import { useSyncExternalStore } from 'react'

let now = 0
let timer: ReturnType<typeof setInterval> | undefined
const listeners = new Set<() => void>()

function tick() {
  now = Date.now()
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!timer) {
    now = Date.now()
    timer = setInterval(tick, 1000)
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && timer) {
      clearInterval(timer)
      timer = undefined
      now = 0
    }
  }
}

function getSnapshot() {
  if (now === 0) now = Date.now()
  return now
}

function getServerSnapshot() {
  return null
}

/**
 * Sisa waktu tahan tiket. Dihitung ulang dari jam setiap detik, bukan
 * dikurangi satu, supaya tetap benar setelah tab tertidur.
 * `null` berarti belum ada pesanan atau masih dirender di server.
 */
export function useHoldCountdown(holdUntil: number | undefined) {
  const current = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  )
  if (holdUntil === undefined || current === null) return null
  const secondsLeft = Math.max(0, Math.ceil((holdUntil - current) / 1000))
  return { secondsLeft, expired: secondsLeft === 0 }
}

/** Hanya untuk tes: melupakan jam yang tersimpan. */
export function resetHoldClock() {
  now = 0
}
