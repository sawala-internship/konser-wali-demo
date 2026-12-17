import { describe, expect, it } from 'vitest'

import {
  formatCountdown,
  formatDate,
  formatLongDate,
  formatRupiah,
} from './format'

describe('format', () => {
  it('menulis rupiah dengan titik ribuan', () => {
    expect(formatRupiah(365_000)).toBe('Rp 365.000')
  })

  it('menulis tanggal sesuai desain', () => {
    expect(formatDate('2026-06-14')).toBe('14 Jun 2026')
    expect(formatLongDate('2026-06-14')).toBe('Minggu, 14 Jun 2026')
  })

  it('menulis hitung mundur dan berhenti di nol', () => {
    expect(formatCountdown(891)).toBe('14:51')
    expect(formatCountdown(-3)).toBe('00:00')
  })
})
