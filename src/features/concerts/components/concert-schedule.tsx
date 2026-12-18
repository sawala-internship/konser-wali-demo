import Link from 'next/link'
import { MapPin } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { formatDate, formatRupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

import { concerts, lowestPrice } from '../data/concerts'
import { landingCopy } from '../data/highlights'
import type { StockStatus } from '../types'

const stockBadgeConfig: Record<
  StockStatus,
  {
    label: string
    variant: 'success' | 'brand' | 'outline'
    dotClass?: string
  }
> = {
  available: {
    label: 'Masih ada',
    variant: 'success',
    dotClass: 'bg-success',
  },
  low: {
    label: 'Hampir habis',
    variant: 'brand',
    dotClass: 'bg-brand',
  },
  'sold-out': {
    label: 'Sold out',
    variant: 'outline',
  },
}

/** Daftar kartu jadwal konser Wali per kota dengan status stok terkini. */
export function ConcertSchedule() {
  const { schedule } = landingCopy

  return (
    <section
      id="jadwal"
      aria-labelledby="jadwal-heading"
      className="scroll-mt-20 border-t py-12 md:py-24"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 md:gap-8 md:px-8">
        <div className="flex flex-col gap-2">
          <h2
            id="jadwal-heading"
            className="text-2xl font-medium tracking-tight text-foreground md:text-[32px] md:leading-[1.2]"
          >
            {schedule.title}
          </h2>
          <p className="max-w-2xl text-base text-muted-foreground">
            {schedule.subtitle}
          </p>
        </div>

        {concerts.length === 0 ? (
          <Card>
            <CardContent className="text-base text-muted-foreground">
              {schedule.emptyMessage}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {concerts.map((concert) => {
              const badge = stockBadgeConfig[concert.status]
              const isSoldOut = concert.status === 'sold-out'

              return (
                <Card key={concert.slug} className="justify-between">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      <h3>{concert.city}</h3>
                    </CardTitle>
                    <p className="font-mono text-sm text-muted-foreground">
                      {formatDate(concert.date)}
                    </p>
                    <CardAction>
                      <Badge variant={badge.variant}>
                        {badge.dotClass && (
                          <span
                            aria-hidden="true"
                            className={cn(
                              'size-1.5 rounded-full',
                              badge.dotClass,
                            )}
                          />
                        )}
                        <span>{badge.label}</span>
                      </Badge>
                    </CardAction>
                  </CardHeader>

                  <CardContent className="flex flex-col gap-1">
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="size-4 shrink-0" aria-hidden="true" />
                      <span>{concert.venue.name}</span>
                    </p>
                    <p
                      className={cn(
                        'text-base tabular-nums',
                        isSoldOut ? 'text-muted-foreground' : 'text-foreground',
                      )}
                    >
                      Mulai {formatRupiah(lowestPrice(concert))}
                    </p>
                  </CardContent>

                  <CardFooter>
                    {isSoldOut ? (
                      <Button
                        type="button"
                        variant="secondary"
                        disabled
                        className="w-full"
                      >
                        {schedule.soldOutCta}
                      </Button>
                    ) : (
                      <Button asChild className="w-full">
                        <Link href={`/konser/${concert.slug}`}>
                          {schedule.availableCta}
                        </Link>
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
