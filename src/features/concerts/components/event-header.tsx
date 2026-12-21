import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { formatDate, formatLongDate } from '@/lib/format'

import { detailCopy } from '../data/detail-copy'
import type { Concert } from '../types'

/** Header menempel halaman detail: tombol kembali ke jadwal, judul, dan tanggal konser. */
export function EventHeader({ concert }: { concert: Concert }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-2 px-4 md:px-8 lg:h-[72px] lg:gap-4">
        <Button asChild variant="outline" size="icon">
          <Link href="/#jadwal" aria-label={detailCopy.header.backLabel}>
            <ArrowLeft className="size-5" aria-hidden="true" />
          </Link>
        </Button>
        <div className="flex min-w-0 flex-col">
          <p className="truncate text-lg leading-6 font-semibold text-foreground">
            {concert.title}
          </p>
          <p className="truncate font-mono text-xs text-muted-foreground">
            <span className="lg:hidden">{formatDate(concert.date)}</span>
            <span className="hidden lg:inline">
              {formatLongDate(concert.date)} · {concert.venue.name}
            </span>
          </p>
        </div>
      </div>
    </header>
  )
}
