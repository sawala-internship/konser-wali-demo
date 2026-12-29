import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

import { detailCopy } from '../data/detail-copy'
import type { TicketCategory } from '../types'
import { stockLabel } from './stock-badge'

/** Posisi tiap area mengikuti desain Stitch. Tribun Reguler ada di dua sisi. */
const zones = [
  { id: 'festival', rects: [{ x: 55, y: 38, width: 230, height: 32 }] },
  { id: 'tribun-vip', rects: [{ x: 70, y: 78, width: 200, height: 34 }] },
  {
    id: 'tribun-reguler',
    rects: [
      { x: 8, y: 38, width: 38, height: 74 },
      { x: 294, y: 38, width: 38, height: 74 },
    ],
  },
] as const

/** Denah zona panggung. Hanya area yang dijual di kota ini yang digambar. */
export function VenueMap({
  categories,
  className,
}: {
  categories: TicketCategory[]
  className?: string
}) {
  const { venueMap } = detailCopy
  const shown = zones.flatMap((zone) => {
    const category = categories.find((item) => item.id === zone.id)
    if (!category) return []
    return [{ ...zone, soldOut: category.status === 'sold-out', category }]
  })

  if (shown.length === 0) return null

  const description = venueMap.description(
    shown.map(({ category, soldOut }) =>
      soldOut ? `${category.name} (${stockLabel('sold-out')})` : category.name,
    ),
  )

  return (
    <section aria-label={venueMap.title} className={className}>
      <Card className="gap-2 p-4 lg:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-muted-foreground uppercase">
          <p>{venueMap.title}</p>
          <p className="font-mono">{venueMap.note}</p>
        </div>

        <svg
          viewBox="0 0 340 120"
          role="img"
          aria-label={description}
          className="mx-auto h-auto w-full max-w-md text-[11px]"
        >
          <rect
            x={70}
            y={6}
            width={200}
            height={24}
            rx={6}
            strokeWidth={1.5}
            className="fill-muted stroke-brand"
          />
          <text
            x={170}
            y={22}
            textAnchor="middle"
            className="fill-foreground font-semibold uppercase"
          >
            {venueMap.stage}
          </text>

          {shown.map(({ id, rects, soldOut }) =>
            rects.map((rect) => {
              const center = rect.x + rect.width / 2
              const middle = rect.y + rect.height / 2

              return (
                <g key={`${id}-${rect.x}`}>
                  <rect
                    {...rect}
                    rx={6}
                    strokeDasharray={soldOut ? '4 3' : undefined}
                    className={cn(
                      'stroke-border',
                      soldOut ? 'fill-card' : 'fill-muted',
                    )}
                  />
                  <text
                    x={center}
                    y={soldOut ? middle - 2 : middle + 4}
                    textAnchor="middle"
                    className={cn(
                      'uppercase',
                      soldOut ? 'fill-muted-foreground' : 'fill-foreground',
                    )}
                  >
                    {venueMap.zones[id]}
                  </text>
                  {soldOut && (
                    <text
                      x={center}
                      y={middle + 11}
                      textAnchor="middle"
                      className="fill-muted-foreground text-[9px]"
                    >
                      {stockLabel('sold-out')}
                    </text>
                  )}
                </g>
              )
            }),
          )}
        </svg>
      </Card>
    </section>
  )
}
