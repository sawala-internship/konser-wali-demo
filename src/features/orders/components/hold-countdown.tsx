import { Timer } from 'lucide-react'

import { formatCountdown } from '@/lib/format'
import { cn } from '@/lib/utils'

import { paymentCopy } from '../data/payment-copy'

const ONE_MINUTE = 60

/** "Tiketmu kami tahan [mm:ss] lagi." Tidak diumumkan tiap detik. */
export function HoldCountdown({
  secondsLeft,
  className,
}: {
  secondsLeft: number
  className?: string
}) {
  return (
    <p className={cn('flex items-center gap-1.5 text-sm', className)}>
      <Timer aria-hidden className="size-4 shrink-0 text-brand" />
      <span>
        {paymentCopy.countdown.before}{' '}
        <span className="font-mono text-brand tabular-nums">
          {formatCountdown(secondsLeft)}
        </span>{' '}
        {paymentCopy.countdown.after}
      </span>
    </p>
  )
}

/**
 * Satu pengumuman untuk pembaca layar saat sisa waktu 1 menit. Region-nya
 * selalu ada supaya perubahan isinya terbaca.
 */
export function HoldCountdownAnnouncer({
  secondsLeft,
}: {
  secondsLeft: number
}) {
  const message =
    secondsLeft > 0 && secondsLeft <= ONE_MINUTE
      ? `${paymentCopy.countdown.before} ${formatCountdown(ONE_MINUTE)} ${paymentCopy.countdown.after}`
      : ''

  return (
    <p aria-live="polite" className="sr-only">
      {message}
    </p>
  )
}
