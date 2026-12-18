'use client'

import { useState } from 'react'
import { Menu, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

import { landingCopy } from '../data/highlights'

/** Navbar responsif halaman landing dengan drawer navigasi mobile. */
export function LandingNavbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 px-4 md:h-[72px] md:px-8">
        <a
          href="#konten"
          className="inline-flex min-h-11 items-center gap-2 rounded-md focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-full bg-brand"
          />
          <span className="text-lg font-semibold tracking-tight text-foreground">
            {landingCopy.brand}
          </span>
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-8 md:flex"
        >
          {landingCopy.nav.links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center rounded-md px-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {item.label}
            </a>
          ))}
          <span
            title="Halaman Cek Pesanan belum tersedia"
            className="inline-flex min-h-11 items-center text-sm text-muted-foreground"
          >
            {landingCopy.nav.pendingLabel}
          </span>
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild>
            <a href="#jadwal">{landingCopy.nav.ctaLabel}</a>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="md:hidden"
                aria-label="Buka menu navigasi"
              >
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" showCloseButton={false}>
              <SheetHeader className="flex-row items-center justify-between">
                <SheetTitle>{landingCopy.brand}</SheetTitle>
                <SheetClose asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Tutup menu navigasi"
                  >
                    <X className="size-5" aria-hidden="true" />
                  </Button>
                </SheetClose>
                <SheetDescription className="sr-only">
                  Navigasi bagian halaman konser Wali.
                </SheetDescription>
              </SheetHeader>
              <nav
                aria-label="Navigasi mobile"
                className="flex flex-col gap-1 px-4"
              >
                {landingCopy.nav.links.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center rounded-md px-3 text-base text-foreground transition-colors hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    {item.label}
                  </a>
                ))}
                <span className="flex min-h-11 items-center px-3 text-base text-muted-foreground">
                  {landingCopy.nav.pendingLabel} (segera hadir)
                </span>
                <div className="pt-3">
                  <Button asChild className="w-full">
                    <a href="#jadwal" onClick={() => setOpen(false)}>
                      {landingCopy.nav.ctaLabel}
                    </a>
                  </Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
