import { TicketIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import type { Concert } from '@/features/concerts'
import { formatDate, formatRupiah } from '@/lib/format'

import { getOrderSummary, type Selection } from '../rules'

interface OrderSummaryProps {
  concert: Concert
  selection: Selection
  children?: React.ReactNode
}

export function OrderSummary({
  concert,
  selection,
  children,
}: OrderSummaryProps) {
  const { lines, serviceFee, total } = getOrderSummary(concert, selection)
  return (
    <Card>
      <CardContent className="grid gap-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg leading-6 font-semibold">
              Ringkasan pesanan
            </h2>
            <p className="text-sm text-muted-foreground">
              {concert.title} · {formatDate(concert.date)}
            </p>
          </div>
          <TicketIcon aria-hidden="true" className="size-5 text-brand" />
        </div>
        <Separator />
        <dl className="grid gap-2 text-sm">
          {lines.map((line) => (
            <div key={line.categoryId} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">
                {line.quantity}× {line.name}
              </dt>
              <dd className="font-mono">{formatRupiah(line.subtotal)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Biaya layanan & gateway</dt>
            <dd className="font-mono">{formatRupiah(serviceFee)}</dd>
          </div>
          <div className="mt-2 flex items-center justify-between gap-4 border-t pt-4 text-lg">
            <dt className="font-semibold">Total bayar</dt>
            <dd className="font-mono">{formatRupiah(total)}</dd>
          </div>
        </dl>
        {children}
      </CardContent>
    </Card>
  )
}
