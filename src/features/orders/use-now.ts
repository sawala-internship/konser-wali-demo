'use client'

import { useEffect, useState } from 'react'

/** Waktu sekarang dalam milidetik, diperbarui setiap detik. Pakai hanya setelah pesanan terbaca di browser. */
export function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return now
}
