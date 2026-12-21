'use client'

import { Skeleton } from '@/components/ui/skeleton'
import { getConcert, type Concert } from '@/features/concerts'
import { formatDate } from '@/lib/format'

import { successCopy } from '../data/success-copy'
import type { Order } from '../order-store'
import { getTickets, type Ticket } from '../tickets'
import { useOrder } from '../use-order'
import { EventDayGuide } from './event-day-guide'
import { OrderStateNotice, type OrderNoticeKind } from './order-state-notice'
import { QrWarning } from './qr-warning'
import { SuccessHero } from './success-hero'
import { TicketActions } from './ticket-actions'
import { TicketList } from './ticket-list'

type View =
  | { kind: 'loading' }
  | { kind: OrderNoticeKind; concertSlug?: string }
  | { kind: 'paid'; order: Order; concert: Concert; tickets: Ticket[] }

/** Menentukan apa yang boleh tampil. Tiket hanya untuk pesanan yang lunas. */
export function getSuccessView(
  order: Order | null | undefined,
  now = Date.now(),
): View {
  if (order === undefined) return { kind: 'loading' }
  if (order === null) return { kind: 'empty' }
  const concert = getConcert(order.concertSlug)
  if (!concert) return { kind: 'error' }
  if (order.status === 'waiting') {
    return now < order.holdUntil
      ? { kind: 'waiting' }
      : { kind: 'expired', concertSlug: concert.slug }
  }
  const tickets = getTickets(order, concert)
  if (tickets.length === 0) return { kind: 'error' }
  return { kind: 'paid', order, concert, tickets }
}

function LoadingView() {
  return (
    <div aria-busy="true" className="flex flex-col items-center gap-8">
      <p role="status" className="sr-only">
        {successCopy.states.loading}
      </p>
      <div className="flex w-full max-w-xl flex-col items-center gap-2">
        <Skeleton className="size-14 rounded-full" />
        <Skeleton className="h-8 w-60" />
        <Skeleton className="h-6 w-72 max-w-full" />
      </div>
      <Skeleton className="h-96 w-full max-w-3xl rounded-xl" />
    </div>
  )
}

export function OrderSuccess() {
  const view = getSuccessView(useOrder())

  if (view.kind === 'loading') return <LoadingView />
  if (view.kind !== 'paid') {
    return <OrderStateNotice kind={view.kind} concertSlug={view.concertSlug} />
  }

  const { order, concert, tickets } = view
  const eventLabel = `${concert.title} · ${formatDate(concert.date)}`

  return (
    <>
      <SuccessHero orderId={order.id} />
      <QrWarning />
      <TicketList tickets={tickets} eventLabel={eventLabel} />
      <TicketActions concert={concert} order={order} />
      <EventDayGuide concert={concert} />
    </>
  )
}
