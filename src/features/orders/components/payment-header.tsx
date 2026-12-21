import type { Route } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { paymentCopy } from '../data/payment-copy'
import { HoldCountdown } from './hold-countdown'

interface PaymentHeaderProps {
  /** `/konser/<slug>` kalau ada pesanan, `/#jadwal` kalau tidak. */
  backHref: Route
  orderId?: string
  /** Tidak diisi saat memuat, tanpa pesanan, atau waktu habis. */
  secondsLeft?: number
}

/** Header halaman pembayaran: kembali, judul, kode pesanan, hitung mundur. */
export function PaymentHeader({
  backHref,
  orderId,
  secondsLeft,
}: PaymentHeaderProps) {
  const { header } = paymentCopy
  const backLabel = orderId ? header.backToTickets : header.backToSchedule
  const showCountdown = secondsLeft !== undefined

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 px-4 md:px-8 lg:h-[72px] lg:gap-4">
        <div className="flex min-w-0 items-center gap-2 lg:gap-4">
          <Button asChild variant="outline" size="icon">
            <Link href={backHref} aria-label={backLabel}>
              <ArrowLeft aria-hidden />
            </Link>
          </Button>
          <div className="flex min-w-0 flex-col">
            <h1 className="truncate text-lg font-semibold">{header.title}</h1>
            {orderId ? (
              <p className="truncate font-mono text-xs text-muted-foreground">
                {orderId}
                <span className="hidden lg:inline"> · {header.step}</span>
              </p>
            ) : null}
          </div>
        </div>
        <p
          className={cn(
            'shrink-0 text-xs text-muted-foreground',
            orderId && 'lg:hidden',
          )}
        >
          {header.step}
        </p>
        {showCountdown ? (
          <HoldCountdown
            secondsLeft={secondsLeft}
            className="hidden shrink-0 rounded-md border bg-card px-4 py-1 lg:flex"
          />
        ) : null}
      </div>
      {showCountdown ? (
        <div className="border-t bg-card lg:hidden">
          <div className="mx-auto max-w-[1200px] px-4 py-1 md:px-8">
            <HoldCountdown secondsLeft={secondsLeft} />
          </div>
        </div>
      ) : null}
    </header>
  )
}
