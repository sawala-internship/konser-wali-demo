import { CircleAlert, Clock, Ticket, Timer } from 'lucide-react'
import type { Route } from 'next'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { cn } from '@/lib/utils'

import { successCopy } from '../data/success-copy'

export type OrderNoticeKind = 'empty' | 'waiting' | 'expired' | 'error'

interface OrderStateNoticeProps {
  kind: OrderNoticeKind
  /** Slug konser untuk tombol "Pilih Tiket Lagi". */
  concertSlug?: string
}

const icons = {
  empty: Ticket,
  waiting: Clock,
  expired: Timer,
  error: CircleAlert,
} as const

function getHref(kind: OrderNoticeKind, concertSlug?: string): Route {
  if (kind === 'waiting') return '/pembayaran'
  if (kind === 'expired' && concertSlug) {
    return `/konser/${concertSlug}` as Route
  }
  return '/#jadwal' as Route
}

/** Kartu pengganti tiket saat pesanan tidak ada, belum lunas, atau rusak. */
export function OrderStateNotice({ kind, concertSlug }: OrderStateNoticeProps) {
  const copy = successCopy.states[kind]
  const Icon = icons[kind]

  return (
    <Card className="mx-auto w-full max-w-3xl py-0">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon
              aria-hidden="true"
              className={cn(
                kind === 'expired' || kind === 'error'
                  ? 'text-destructive'
                  : 'text-muted-foreground',
              )}
            />
          </EmptyMedia>
          <EmptyTitle>
            <h1 className="text-lg font-medium">{copy.title}</h1>
          </EmptyTitle>
          {'description' in copy ? (
            <EmptyDescription>{copy.description}</EmptyDescription>
          ) : null}
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link href={getHref(kind, concertSlug)}>{copy.action}</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </Card>
  )
}
