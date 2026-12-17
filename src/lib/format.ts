const number = new Intl.NumberFormat('id-ID')

export function formatRupiah(value: number) {
  return `Rp ${number.format(value)}`
}

function parseLocalDate(date: string) {
  return new Date(`${date}T00:00:00Z`)
}

/** 2026-06-14 menjadi "14 Jun 2026". */
export function formatDate(date: string) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parseLocalDate(date))
}

/** 2026-06-14 menjadi "Minggu, 14 Jun 2026". */
export function formatLongDate(date: string) {
  const weekday = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    timeZone: 'UTC',
  }).format(parseLocalDate(date))
  return `${weekday}, ${formatDate(date)}`
}

/** 891 detik menjadi "14:51". */
export function formatCountdown(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds))
  const minutes = String(Math.floor(safe / 60)).padStart(2, '0')
  return `${minutes}:${String(safe % 60).padStart(2, '0')}`
}
