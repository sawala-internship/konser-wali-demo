'use client'

import { useEffect } from 'react'
import type { Route } from 'next'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { TicketIcon, TimerIcon, TimerOffIcon } from 'lucide-react'

import { PageHeader } from '@/components/shared/page-header'
import { StatusCard } from '@/components/shared/status-card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getConcert } from '@/features/concerts'
import { formatCountdown } from '@/lib/format'

import type { Order } from '../order-store'
import { useNow } from '../use-now'
import { useOrder } from '../use-order'
import { PaymentForm } from './payment-form'

interface PaymentPageProps {
  simulateFailure: boolean
}

export function PaymentPage({ simulateFailure }: PaymentPageProps) {
  const order = useOrder()
  if (order === undefined) return <PaymentSkeleton />
  if (order === null) return <NoOrder />
  return (
    <ActiveOrder
      key={order.id}
      order={order}
      simulateFailure={simulateFailure}
    />
  )
}

function ActiveOrder({
  order,
  simulateFailure,
}: PaymentPageProps & { order: Order }) {
  const router = useRouter()
  const now = useNow()
  const concert = getConcert(order.concertSlug)
  const isPaid = order.status === 'paid'

  useEffect(() => {
    if (isPaid) router.replace('/berhasil')
  }, [isPaid, router])

  if (isPaid) return <PaymentSkeleton />
  if (!concert) return <NoOrder />

  const secondsLeft = Math.ceil((order.holdUntil - now) / 1000)
  const isExpired = secondsLeft <= 0
  const eventHref = `/konser/${concert.slug}` as Route

  return (
    <>
      <PageHeader
        title="Dikit lagi, nih!"
        detail={`${order.id} · Langkah 2/2`}
        backHref={eventHref}
        backLabel="Kembali pilih tiket"
      />
      {isExpired ? (
        <MessageMain>
          <StatusCard
            icon={TimerOffIcon}
            heading="h1"
            tone="error"
            title="Waktunya habis."
            description="Pilih tiket lagi, ya."
          >
            <Button asChild>
              <Link href={eventHref}>Pilih Tiket Lagi</Link>
            </Button>
          </StatusCard>
        </MessageMain>
      ) : (
        <>
          <section
            aria-label="Sisa waktu"
            className="sticky top-0 z-10 border-b bg-background"
          >
            <p
              role="timer"
              className="mx-auto flex max-w-[1200px] items-center gap-1.5 px-4 py-2 text-sm md:px-8"
            >
              <TimerIcon aria-hidden="true" className="size-4 text-brand" />
              <span>
                Tiketmu kami tahan{' '}
                <span className="font-mono text-brand">
                  {formatCountdown(secondsLeft)}
                </span>{' '}
                lagi.
              </span>
            </p>
          </section>
          <PaymentForm
            order={order}
            concert={concert}
            simulateFailure={simulateFailure}
          />
        </>
      )}
    </>
  )
}

export function NoOrder() {
  return (
    <>
      <PageHeader
        title="Pesananmu"
        detail="Belum ada nomor pesanan"
        backHref="/"
        backLabel="Kembali ke beranda"
      />
      <MessageMain>
        <StatusCard
          icon={TicketIcon}
          heading="h1"
          title="Belum ada pesanan."
          description="Pilih kota dan tiketmu dulu, ya."
        >
          <Button asChild>
            <Link href="/#jadwal">Lihat Jadwal</Link>
          </Button>
        </StatusCard>
      </MessageMain>
    </>
  )
}

function MessageMain({ children }: { children: React.ReactNode }) {
  return (
    <main id="konten" className="mx-auto max-w-2xl px-4 py-12 md:px-8">
      {children}
    </main>
  )
}

export function PaymentSkeleton() {
  return (
    <main
      id="konten"
      aria-busy="true"
      className="mx-auto grid max-w-[1200px] gap-4 px-4 py-24 md:px-8"
    >
      <p className="sr-only">Memuat pesananmu</p>
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-72 w-full rounded-xl" />
    </main>
  )
}
