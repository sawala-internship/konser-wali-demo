import Link from 'next/link'
import { MapPinIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate, formatRupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

import { lowestPrice } from '../data/concerts'
import type { Concert } from '../types'
import { StockBadge } from './stock-badge'

export function ConcertCard({ concert }: { concert: Concert }) {
  const isSoldOut = concert.status === 'sold-out'
  return (
    <Card>
      <CardContent>
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg leading-6 font-semibold">{concert.city}</h3>
          <StockBadge status={concert.status} />
        </div>
        <p className="font-mono text-sm text-muted-foreground">
          {formatDate(concert.date)}
        </p>
        <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
          {concert.venue.name}
        </p>
        <p className={cn('mt-1', isSoldOut && 'text-muted-foreground')}>
          Mulai {formatRupiah(lowestPrice(concert))}
        </p>
        {isSoldOut ? (
          <Button disabled variant="outline" className="mt-4 w-full">
            Tiket Habis
          </Button>
        ) : (
          <Button asChild className="mt-4 w-full">
            <Link
              href={`/konser/${concert.slug}`}
              aria-label={`Pilih Kota Ini: ${concert.city}`}
            >
              Pilih Kota Ini
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
