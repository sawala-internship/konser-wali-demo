import Image from 'next/image'
import { CalendarDays, Clock, Map as MapIcon, MapPin } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatLongDate } from '@/lib/format'

import { detailCopy } from '../data/detail-copy'
import { landingCopy } from '../data/highlights'
import type { Concert } from '../types'
import { StockBadge } from './stock-badge'

/** Poster, judul, tanggal, jam, dan venue satu kota. */
export function EventOverview({ concert }: { concert: Concert }) {
  const { overview } = detailCopy
  const { image } = landingCopy.hero

  return (
    <section aria-labelledby="event-title" className="flex flex-col gap-6">
      <div className="relative h-[200px] overflow-hidden rounded-xl border bg-card sm:h-[240px] lg:h-[280px]">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          preload
          sizes="(min-width: 1024px) 660px, 100vw"
          className="object-cover"
        />
        <div className="absolute bottom-2 left-4 lg:bottom-4">
          <StockBadge status={concert.status} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1
            id="event-title"
            className="text-2xl leading-[30px] font-medium tracking-tight text-balance text-foreground md:text-[32px] md:leading-[38px]"
          >
            {concert.title}
          </h1>
          <p className="text-sm text-pretty text-muted-foreground lg:text-base">
            {concert.summary}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-2 lg:gap-4">
          <Card className="gap-1 p-4">
            <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <CalendarDays className="size-4" aria-hidden="true" />
              {overview.dateLabel}
            </dt>
            <dd className="text-sm text-foreground">
              {formatLongDate(concert.date)}
            </dd>
          </Card>
          <Card className="gap-1 p-4">
            <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <Clock className="size-4" aria-hidden="true" />
              {overview.timeLabel}
            </dt>
            <dd className="text-sm text-foreground tabular-nums">
              {overview.time(concert.gateTime, concert.startTime)}
            </dd>
          </Card>
        </dl>

        <Card className="flex-row items-center justify-between gap-4 p-4">
          <div className="flex min-w-0 items-start gap-2">
            <MapPin
              className="mt-0.5 size-5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-lg leading-6 font-semibold text-foreground">
                {concert.venue.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {concert.venue.address}
              </p>
            </div>
          </div>
          <Button asChild variant="outline">
            <a
              href={concert.venue.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapIcon aria-hidden="true" />
              {overview.mapLabel}
              <span className="sr-only">
                {' '}
                {overview.mapLabelHidden(concert.venue.name)} {overview.newTab}
              </span>
            </a>
          </Button>
        </Card>
      </div>
    </section>
  )
}
