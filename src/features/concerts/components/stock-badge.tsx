import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

import type { StockStatus } from '../types'

const styles = {
  available: { variant: 'success', label: 'Masih ada' },
  low: { variant: 'brand', label: 'Hampir habis' },
  'sold-out': { variant: 'secondary', label: 'Sold out' },
} as const

export function StockBadge({ status }: { status: StockStatus }) {
  const { variant, label } = styles[status]
  return (
    <Badge
      variant={variant}
      className={cn(
        'border-border py-1',
        status === 'sold-out' && 'text-muted-foreground',
      )}
    >
      {status === 'sold-out' ? null : (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      )}
      {label}
    </Badge>
  )
}
