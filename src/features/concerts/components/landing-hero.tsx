import Image from 'next/image'
import { ArrowRight } from 'lucide-react'

import { Button } from '@/components/ui/button'

import { landingCopy } from '../data/highlights'

/** Section hero halaman landing dengan foto panggung dan CTA ke jadwal kota. */
export function LandingHero() {
  const { hero } = landingCopy

  return (
    <section aria-labelledby="hero-heading" className="pt-5 pb-12 md:py-24">
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-8">
          <div className="lg:order-2 lg:col-span-6">
            <div className="relative h-[188px] overflow-hidden rounded-xl border bg-card sm:h-[260px] lg:h-[360px]">
              <Image
                src={hero.image.src}
                alt={hero.image.alt}
                fill
                priority
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
              <div className="absolute bottom-3 left-3">
                <span className="inline-flex items-center rounded-md border bg-background px-2.5 py-1 font-mono text-xs font-medium text-foreground">
                  {hero.badge}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start gap-4 lg:order-1 lg:col-span-6 lg:gap-6">
            <h1
              id="hero-heading"
              className="text-[36px] leading-[1.15] font-normal tracking-tight text-foreground md:text-[56px] md:leading-[1.1]"
            >
              {hero.title}
            </h1>

            <p className="max-w-prose text-base text-muted-foreground">
              {hero.subtitle}
            </p>

            <div className="flex w-full flex-col items-stretch gap-2 pt-1 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
              <Button asChild className="w-full sm:w-auto">
                <a href="#jadwal">
                  {hero.ctaLabel}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
              <span className="text-center text-sm text-muted-foreground sm:text-left">
                {hero.helperText}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
