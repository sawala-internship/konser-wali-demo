import { Clock, ListMusic, type LucideIcon } from 'lucide-react'

import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import { type ConcertHighlight, landingCopy } from '../data/highlights'

const highlightIcons: Record<ConcertHighlight['id'], LucideIcon> = {
  setlist: ListMusic,
  lineup: Clock,
}

/** Ringkasan highlight konser: setlist lagu andalan serta lineup dan jam pintu. */
export function ConcertHighlights() {
  const { about } = landingCopy

  return (
    <section
      id="tentang-konser"
      aria-labelledby="tentang-heading"
      className="scroll-mt-20 border-t py-12 md:py-24"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 md:gap-8 md:px-8">
        <div className="flex flex-col gap-2">
          <h2
            id="tentang-heading"
            className="text-2xl font-medium tracking-tight text-foreground md:text-[32px] md:leading-[1.2]"
          >
            {about.title}
          </h2>
          <p className="max-w-prose text-base text-muted-foreground">
            {about.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          {about.cards.map((item) => {
            const Icon = highlightIcons[item.id]

            return (
              <Card key={item.id}>
                <CardHeader>
                  <CardTitle className="text-lg">
                    <h3>{item.title}</h3>
                  </CardTitle>
                  <CardAction>
                    <Icon className="size-5 text-brand" aria-hidden="true" />
                  </CardAction>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
