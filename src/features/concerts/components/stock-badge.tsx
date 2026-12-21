import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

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

/** Label status stok, sama dengan yang tampil di kartu jadwal landing. */
export function stockLabel(status: StockStatus) {
  return stockBadgeConfig[status].label
}

/** Badge status stok kota atau kategori. Status ditulis dengan teks, bukan hanya warna. */
export function StockBadge({
  status,
  className,
}: {
  status: StockStatus
  className?: string
}) {
  const badge = stockBadgeConfig[status]

  return (
    <Badge variant={badge.variant} className={className}>
      {badge.dotClass && (
        <span
          aria-hidden="true"
          className={cn('size-1.5 rounded-full', badge.dotClass)}
        />
      )}
      <span>{badge.label}</span>
    </Badge>
  )
}
