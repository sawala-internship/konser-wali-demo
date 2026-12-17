import { MinusIcon, PlusIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { StockBadge, type TicketCategory } from '@/features/concerts'
import { formatRupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

interface TicketCategoryCardProps {
  category: TicketCategory
  quantity: number
  isFull: boolean
  onChange: (change: 1 | -1) => void
}

export function TicketCategoryCard({
  category,
  quantity,
  isFull,
  onChange,
}: TicketCategoryCardProps) {
  const isSoldOut = category.status === 'sold-out'
  return (
    <Card>
      <CardContent>
        <div className="flex items-start justify-between gap-3">
          <h3
            className={cn(
              'text-lg leading-6 font-semibold',
              isSoldOut && 'text-muted-foreground',
            )}
          >
            {category.name}
          </h3>
          <StockBadge status={category.status} />
        </div>
        <p
          className={cn(
            'mt-1 font-mono text-sm',
            isSoldOut && 'text-muted-foreground',
          )}
        >
          {formatRupiah(category.price)}
        </p>
        <p className="mt-4 text-sm text-muted-foreground">
          {category.description}
        </p>
        <Separator className="mt-4 mb-2" />
        {isSoldOut ? (
          <p className="pt-2 text-sm text-muted-foreground">
            Yah, kategori ini udah ludes. Cek yang lain, yuk!
          </p>
        ) : (
          <div
            role="group"
            aria-label={`Jumlah tiket ${category.name}`}
            className="flex items-center justify-between"
          >
            <span className="text-sm text-muted-foreground">Jumlah</span>
            <div className="flex items-center">
              <Button
                variant="outline"
                size="icon"
                aria-label={`Kurangi tiket ${category.name}`}
                disabled={quantity === 0}
                onClick={() => onChange(-1)}
              >
                <MinusIcon />
              </Button>
              <output className="w-11 text-center font-mono">{quantity}</output>
              <Button
                variant="outline"
                size="icon"
                aria-label={`Tambah tiket ${category.name}`}
                disabled={isFull}
                onClick={() => onChange(1)}
              >
                <PlusIcon />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
