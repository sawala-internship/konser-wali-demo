'use client'

import { useSyncExternalStore } from 'react'

/** Sama dengan breakpoint `lg` Tailwind (1024 px). */
const QUERY = '(min-width: 64rem)'

function subscribe(listener: () => void) {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', listener)
  return () => media.removeEventListener('change', listener)
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches
}

function getServerSnapshot() {
  return false
}

/**
 * Tata letak dua kolom. Dipakai supaya checkbox S&K dan tombol bayar hanya
 * dirender sekali: di kartu ringkasan (desktop) atau di kartu sendiri dan bar
 * bawah (HP).
 */
export function useIsDesktop() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
