'use client'

import { CircleAlert } from 'lucide-react'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card } from '@/components/ui/card'
import { Empty, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import {
  detailCopy,
  StockBadge,
  type TicketCategory,
} from '@/features/concerts'
import { formatRupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

import { MAX_TICKETS } from '../rules'
import { QuantityStepper } from './quantity-stepper'
import { useTicketSelection } from './ticket-selection'

function CategoryCard({ category }: { category: TicketCategory }) {
  const { tickets } = detailCopy
  const soldOut = category.status === 'sold-out'
  const price = formatRupiah(category.price)

  return (
    <Card
      className={cn(
        'gap-4 px-6',
        'lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-x-6 lg:gap-y-1',
      )}
    >
      <div className="flex items-start justify-between gap-2 lg:col-start-1 lg:items-center lg:justify-start">
        <div className="flex flex-col gap-1">
          <h3
            className={cn(
              'text-lg leading-6 font-semibold',
              soldOut ? 'text-muted-foreground' : 'text-foreground',
            )}
          >
            {category.name}
          </h3>
          <p
            className={cn(
              'text-sm font-medium tabular-nums lg:hidden',
              soldOut ? 'text-muted-foreground' : 'text-foreground',
            )}
          >
            {price}
          </p>
        </div>
        <StockBadge status={category.status} className="shrink-0" />
      </div>

      <p className="text-sm text-pretty text-muted-foreground lg:col-start-1">
        {category.description}
      </p>

      <p
        className={cn(
          'hidden pt-1 text-sm font-medium tabular-nums lg:col-start-1 lg:block',
          soldOut ? 'text-muted-foreground' : 'text-foreground',
        )}
      >
        {price}
      </p>

      {soldOut ? (
        <p className="border-t pt-2 text-sm text-muted-foreground lg:col-start-1 lg:border-0 lg:pt-0">
          {tickets.soldOut}
        </p>
      ) : (
        <div className="flex items-center justify-between gap-2 border-t pt-2 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:border-0 lg:pt-0">
          <span className="text-sm text-muted-foreground lg:sr-only">
            {tickets.quantityLabel}
          </span>
          <QuantityStepper
            categoryId={category.id}
            categoryName={category.name}
          />
        </div>
      )}
    </Card>
  )
}

/** Bagian "Mau nonton dari mana?": pesan batas, kartu kategori, dan kondisi kosong. */
export function TicketCategories({ map }: { map?: React.ReactNode }) {
  const { concert, atLimit } = useTicketSelection()
  const { tickets } = detailCopy

  return (
    <section aria-labelledby="ticket-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2
          id="ticket-heading"
          className="text-2xl leading-[30px] font-medium tracking-tight text-balance text-foreground md:text-[32px] md:leading-[38px]"
        >
          {tickets.title}
        </h2>
        <p className="text-sm text-muted-foreground">
          {tickets.subtitle(MAX_TICKETS)}
        </p>
      </div>

      {map}

      {atLimit && (
        <Alert>
          <CircleAlert aria-hidden="true" />
          <AlertDescription>{tickets.limit(MAX_TICKETS)}</AlertDescription>
        </Alert>
      )}

      {concert.categories.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>{tickets.empty}</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-4">
          {concert.categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      )}
    </section>
  )
}
