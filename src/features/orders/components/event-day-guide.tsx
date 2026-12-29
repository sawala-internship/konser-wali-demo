import { DoorOpen } from 'lucide-react'

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { Concert } from '@/features/concerts'

import { successCopy } from '../data/success-copy'

/**
 * Panduan hari-H dari data konser. Aturan identitas dan tukar gelang belum
 * ditampilkan sampai panitia memutuskan.
 */
export function EventDayGuide({ concert }: { concert: Concert }) {
  const { guide } = successCopy
  const items = [
    {
      id: 'gate',
      icon: DoorOpen,
      title: guide.gate.title(concert.gateTime),
      description: guide.gate.description(concert.startTime),
    },
  ]

  return (
    <section
      aria-labelledby="judul-panduan"
      className="mx-auto flex w-full max-w-3xl flex-col gap-4 md:max-w-4xl print:hidden"
    >
      <h2
        id="judul-panduan"
        className="text-2xl font-medium tracking-tight md:text-[32px] md:leading-[38px]"
      >
        {guide.heading}
      </h2>
      <ul className="grid grid-cols-1 gap-4 md:gap-6">
        {items.map(({ id, icon: Icon, title, description }) => (
          <li key={id}>
            <Card className="h-full">
              <CardHeader className="gap-1">
                <Icon
                  aria-hidden="true"
                  className="size-5 text-muted-foreground"
                />
                <CardTitle>
                  <h3 className="text-lg leading-6">{title}</h3>
                </CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}
