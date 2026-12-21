'use client'

import { useEffect, useState } from 'react'
import type { Route } from 'next'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Ticket, TimerOff } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { getConcert } from '@/features/concerts'
import { formatDate } from '@/lib/format'

import { paymentCopy } from '../data/payment-copy'
import { getOrderSummary } from '../rules'
import { useHoldCountdown } from '../use-hold-countdown'
import { useOrder } from '../use-order'
import { CheckoutForm } from './checkout-form'
import { HoldCountdownAnnouncer } from './hold-countdown'
import { PaymentHeader } from './payment-header'
import { PaymentSkeleton } from './payment-skeleton'
import { PaymentStatusCard } from './payment-status-card'

const SCHEDULE: Route = '/#jadwal'

/**
 * Halaman pembayaran. Pesanan dibaca dari `sessionStorage` lewat `useOrder`,
 * jadi semua kondisi baru diketahui setelah halaman jalan di browser.
 */
export function PaymentPage({ simulateFailure }: { simulateFailure: boolean }) {
  const router = useRouter()
  const order = useOrder()
  const countdown = useHoldCountdown(order?.holdUntil)
  const [expiredByPayment, setExpiredByPayment] = useState(false)
  const [formWasShown, setFormWasShown] = useState(false)

  const concert = order ? getConcert(order.concertSlug) : undefined
  const summary =
    order && concert ? getOrderSummary(concert, order.selection) : null
  const hasOrder = Boolean(order && concert && summary?.lines.length)
  const paid = order?.status === 'paid'
  const expired = Boolean(countdown?.expired) || expiredByPayment

  useEffect(() => {
    if (paid) router.replace('/berhasil')
  }, [paid, router])

  const loading = order === undefined || paid
  const showForm = !loading && hasOrder && !expired

  // Fokus hanya dipindah kalau waktu habis saat form sedang dibuka, bukan
  // saat halaman dibuka dengan pesanan yang sudah kedaluwarsa.
  if (showForm && !formWasShown) setFormWasShown(true)

  const backHref: Route =
    hasOrder && concert && !loading
      ? (`/konser/${concert.slug}` as Route)
      : SCHEDULE
  const { status } = paymentCopy

  let content: React.ReactNode
  if (loading) {
    content = <PaymentSkeleton />
  } else if (!hasOrder || !concert || !summary) {
    content = (
      <PaymentStatusCard
        icon={Ticket}
        tone="muted"
        title={status.empty.title}
        description={status.empty.description}
        className="max-w-xl"
      >
        <Button asChild>
          <Link href={SCHEDULE}>{status.empty.action}</Link>
        </Button>
      </PaymentStatusCard>
    )
  } else if (expired) {
    content = (
      <div role="alert">
        <PaymentStatusCard
          icon={TimerOff}
          tone="destructive"
          title={status.expired.title}
          description={status.expired.description}
          focusOnMount={formWasShown}
          className="max-w-xl"
        >
          <Button asChild>
            <Link href={`/konser/${concert.slug}`}>
              {status.expired.action}
            </Link>
          </Button>
        </PaymentStatusCard>
      </div>
    )
  } else {
    content = (
      <CheckoutForm
        concertLine={`${concert.title} · ${formatDate(concert.date)}`}
        summary={summary}
        simulateFailure={simulateFailure}
        onExpired={() => setExpiredByPayment(true)}
      />
    )
  }

  return (
    <>
      <PaymentHeader
        backHref={backHref}
        orderId={!loading && hasOrder ? order?.id : undefined}
        secondsLeft={showForm ? countdown?.secondsLeft : undefined}
      />
      {showForm && countdown ? (
        <HoldCountdownAnnouncer secondsLeft={countdown.secondsLeft} />
      ) : null}
      <main
        id="konten"
        aria-busy={loading || undefined}
        className="mx-auto w-full max-w-[1200px] px-4 pt-6 pb-12 md:px-8 lg:pt-8"
      >
        {content}
      </main>
    </>
  )
}
