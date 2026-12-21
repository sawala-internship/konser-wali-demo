import type { ReactNode } from 'react'
import { Ticket } from 'lucide-react'

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { formatRupiah } from '@/lib/format'

import { paymentCopy } from '../data/payment-copy'
import type { getOrderSummary } from '../rules'

interface OrderSummaryCardProps {
  /** Contoh: "Wali Live in Jakarta · 14 Jun 2026". */
  concertLine: string
  summary: ReturnType<typeof getOrderSummary>
  /** Checkbox S&K dan tombol bayar di desktop. */
  footer?: ReactNode
}

/** Ringkasan pesanan dan rincian biaya dari `getOrderSummary`. */
export function OrderSummaryCard({
  concertLine,
  summary,
  footer,
}: OrderSummaryCardProps) {
  const { summary: copy } = paymentCopy

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          <h2>{copy.title}</h2>
        </CardTitle>
        <CardDescription>{concertLine}</CardDescription>
        <CardAction>
          <Ticket aria-hidden className="size-5 text-muted-foreground" />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Separator />
        <dl className="flex flex-col gap-2 text-sm">
          {summary.lines.map((line) => (
            <div
              key={line.categoryId}
              className="flex items-center justify-between gap-2"
            >
              <dt className="text-muted-foreground">
                {line.quantity}× {line.name}
              </dt>
              <dd className="font-medium tabular-nums">
                {formatRupiah(line.subtotal)}
              </dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">{copy.serviceFee}</dt>
            <dd className="font-medium tabular-nums">
              {formatRupiah(summary.serviceFee)}
            </dd>
          </div>
        </dl>
        <Separator />
        <p className="flex items-center justify-between gap-2 text-lg font-semibold">
          <span>{copy.total}</span>
          <span className="tabular-nums">{formatRupiah(summary.total)}</span>
        </p>
      </CardContent>
      {footer ? (
        <CardFooter className="flex-col items-stretch gap-4">
          <Separator />
          {footer}
        </CardFooter>
      ) : null}
    </Card>
  )
}
