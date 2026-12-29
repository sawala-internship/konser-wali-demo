import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { HOLD_MINUTES } from './rules'
import { resetHoldClock, useHoldCountdown } from './use-hold-countdown'

const start = new Date(2026, 11, 21, 10, 0, 0).getTime()

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(start)
  resetHoldClock()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('hitung mundur tahan tiket', () => {
  it('mulai dari 15 menit dan berkurang tiap detik', () => {
    const holdUntil = start + HOLD_MINUTES * 60_000
    const { result } = renderHook(() => useHoldCountdown(holdUntil))
    expect(result.current).toEqual({ secondsLeft: 900, expired: false })

    act(() => vi.advanceTimersByTime(9_000))
    expect(result.current?.secondsLeft).toBe(891)
  })

  it('habis di 00:00', () => {
    const holdUntil = start + 2_000
    const { result } = renderHook(() => useHoldCountdown(holdUntil))
    act(() => vi.advanceTimersByTime(2_000))
    expect(result.current).toEqual({ secondsLeft: 0, expired: true })
  })

  it('tidak menghitung tanpa pesanan', () => {
    const { result } = renderHook(() => useHoldCountdown(undefined))
    expect(result.current).toBeNull()
  })
})
