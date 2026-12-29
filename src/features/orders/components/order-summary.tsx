'use client'

import { ArrowRight, CircleAlert } from 'lucide-react'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { detailCopy, stockLabel } from '@/features/concerts'
import { formatRupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

import { useTicketSelection } from './ticket-selection'

/**
 * Ringkasan pilihan tiket. Di bawah `lg` menjadi bar yang menempel di bawah
 * layar (sticky, jadi berhenti di atas keterangan latihan). Mulai `lg` menjadi
 * kartu yang menempel di kolom kanan.
 */
export function OrderSummary({ className }: { className?: string }) {
  const {
    concert,
    ticketCount,
    ticketTotal,
    hasAvailableCategory,
    canSubmit,
    status,
    submit,
  } = useTicketSelection()
  const { summary, tickets } = detailCopy

  const statusText =
    concert.categories.length > 0 && !hasAvailableCategory
      ? stockLabel('sold-out')
      : ticketCount > 0
        ? summary.selected(ticketCount)
        : summary.nothingSelected

  return (
    <section
      aria-labelledby="summary-heading"
      className={cn(
        'sticky bottom-0 z-30 border-t bg-card',
        'lg:top-24 lg:bottom-auto lg:self-start lg:rounded-xl lg:border',
        className,
      )}
    >
      <div className="mx-auto grid min-h-[76px] max-w-[1200px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-2 md:px-8 lg:gap-x-0 lg:gap-y-4 lg:p-6">
        <h2
          id="summary-heading"
          className="sr-only lg:not-sr-only lg:col-start-1 lg:row-start-1 lg:border-b lg:pb-2 lg:text-lg lg:leading-6 lg:font-semibold lg:text-foreground"
        >
          {summary.title}
        </h2>

        <p
          aria-live="polite"
          className="col-start-1 row-start-2 text-sm text-muted-foreground lg:col-start-2 lg:row-start-1 lg:self-stretch lg:border-b lg:pb-2 lg:text-right"
        >
          {statusText}
        </p>

        <p className="sr-only lg:not-sr-only lg:col-start-1 lg:row-start-2 lg:text-base lg:text-muted-foreground">
          {summary.subtotalLabel}
        </p>

        <p className="col-start-1 row-start-3 text-lg leading-6 font-semibold text-foreground tabular-nums lg:col-start-2 lg:row-start-2 lg:text-right">
          {formatRupiah(ticketTotal)}
        </p>

        <Button
          type="button"
          disabled={!canSubmit}
          aria-busy={status === 'submitting'}
          onClick={submit}
          className="col-start-2 row-span-2 row-start-2 lg:col-span-2 lg:col-start-1 lg:row-span-1 lg:row-start-3 lg:w-full"
        >
          {summary.cta}
          {status === 'submitting' ? (
            <Spinner aria-hidden="true" />
          ) : (
            <ArrowRight aria-hidden="true" />
          )}
        </Button>

        {(status === 'error' || status === 'sold-out') && (
          <Alert
            variant="destructive"
            className="col-span-2 row-start-1 mb-2 lg:row-start-4 lg:mb-0"
          >
            <CircleAlert aria-hidden="true" />
            <AlertDescription>
              {status === 'sold-out' ? tickets.soldOut : summary.saveError}
            </AlertDescription>
          </Alert>
        )}
      </div>
    </section>
  )
}
