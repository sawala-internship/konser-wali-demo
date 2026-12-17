import { Card, CardContent } from '@/components/ui/card'
import type { Concert } from '@/features/concerts'

/** Denah sederhana dari desain. Hanya menggambar zona yang dijual di kota itu. */
export function StageMap({ concert }: { concert: Concert }) {
  const has = (id: string) => concert.categories.some((item) => item.id === id)
  const zone =
    'flex items-center justify-center rounded-md border bg-secondary text-xs'
  return (
    <Card className="py-4">
      <CardContent className="px-4">
        <div className="flex justify-between gap-4 text-xs text-muted-foreground">
          <h3>DENAH ZONA PANGGUNG</h3>
          <p className="font-mono">NON-SEATED / ZONA</p>
        </div>
        <div
          role="img"
          aria-label={`Panggung di depan, lalu ${concert.categories.map((item) => item.name).join(', ')}.`}
          className="mx-auto mt-3 grid max-w-md grid-cols-[2.5rem_1fr_2.5rem] gap-2"
        >
          <span className={`${zone} col-start-2 mx-4 h-7 border-brand`}>
            PANGGUNG WALI
          </span>
          {has('tribun-reguler') ? (
            <span
              className={`${zone} col-start-1 row-span-2 row-start-2 text-muted-foreground`}
            >
              REG
            </span>
          ) : null}
          <span className={`${zone} col-start-2 row-start-2 h-8`}>
            FESTIVAL (BERDIRI)
          </span>
          {has('tribun-vip') ? (
            <span className={`${zone} col-start-2 row-start-3 mx-4 h-8`}>
              TRIBUN VIP
            </span>
          ) : null}
          {has('tribun-reguler') ? (
            <span
              className={`${zone} col-start-3 row-span-2 row-start-2 text-muted-foreground`}
            >
              REG
            </span>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
