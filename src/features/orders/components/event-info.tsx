import Image from 'next/image'
import { CalendarIcon, ClockIcon, MapIcon, MapPinIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { StockBadge, type Concert } from '@/features/concerts'
import { formatLongDate } from '@/lib/format'

export function EventInfo({ concert }: { concert: Concert }) {
  return (
    <>
      <div className="relative aspect-[16/9] overflow-hidden rounded-xl border">
        <Image
          src="/images/panggung.jpg"
          alt="Tiga musisi di atas panggung dengan lampu biru dan merah"
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
        <div className="absolute bottom-3 left-3">
          <StockBadge status={concert.status} />
        </div>
      </div>
      <h1 className="mt-6 text-2xl leading-tight font-medium tracking-tight md:text-[32px]">
        {concert.title} — Tur 2026
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">{concert.summary}</p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <CalendarIcon aria-hidden="true" className="size-4" /> Tanggal
            </p>
            <p className="mt-1 text-sm">{formatLongDate(concert.date)}</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <ClockIcon aria-hidden="true" className="size-4" /> Waktu
            </p>
            <p className="mt-1 text-sm">
              Gate {concert.gateTime} · Mulai {concert.startTime}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4 py-4">
        <CardContent className="flex items-center gap-3 px-4">
          <MapPinIcon
            aria-hidden="true"
            className="size-5 shrink-0 self-start text-brand"
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg leading-6 font-semibold">
              {concert.venue.name}
            </h2>
            <p className="text-sm text-muted-foreground">
              {concert.venue.address}
            </p>
          </div>
          <Button asChild variant="outline">
            <a
              href={concert.venue.mapUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Peta ${concert.venue.name}, buka tab baru`}
            >
              <MapIcon /> Peta
            </a>
          </Button>
        </CardContent>
      </Card>
    </>
  )
}
