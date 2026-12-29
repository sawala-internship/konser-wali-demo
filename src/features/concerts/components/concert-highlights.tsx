import { Clock, ExternalLink, ListMusic, type LucideIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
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

/** Daftar lagu bernomor dengan tautan pencarian YouTube per lagu. */
function SongList({ songs }: { songs: string[] }) {
  const { setlist } = landingCopy

  return (
    <ol className="flex flex-col divide-y border-t">
      {songs.map((song, index) => (
        <li key={song} className="flex items-center gap-3 py-1">
          <span
            aria-hidden="true"
            className="w-5 font-mono text-sm text-muted-foreground tabular-nums"
          >
            {index + 1}
          </span>
          <span className="min-w-0 flex-1 text-sm text-foreground">{song}</span>
          <Button asChild variant="link">
            <a
              href={setlist.listenUrl(song)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {setlist.listenLabel}
              <span className="sr-only"> {setlist.listenHidden(song)}</span>
              <ExternalLink aria-hidden="true" />
            </a>
          </Button>
        </li>
      ))}
    </ol>
  )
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
                <CardContent className="flex flex-col gap-4">
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                  {'songs' in item && item.songs && (
                    <SongList songs={item.songs} />
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
