import Link from 'next/link'
import { MenuIcon } from 'lucide-react'

import { Brand } from '@/components/shared/brand'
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

const links = [
  { href: '/#jadwal', label: 'Jadwal' },
  { href: '/#tentang', label: 'Tentang Konser' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/pembayaran', label: 'Cek Pesanan' },
] as const

export function LandingHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 px-4 md:h-18 md:px-8">
        <Brand />
        <nav aria-label="Menu utama" className="hidden gap-2 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex min-h-11 items-center rounded-md px-3 text-sm text-muted-foreground hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex gap-2">
          <Button asChild className="px-4">
            <Link href="/#jadwal">Beli Tiket</Link>
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label="Buka menu"
                className="md:hidden"
              >
                <MenuIcon />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
                <SheetDescription className="sr-only">
                  Pindah ke bagian lain di halaman ini.
                </SheetDescription>
              </SheetHeader>
              <nav aria-label="Menu HP" className="grid px-4">
                {links.map((link) => (
                  <SheetClose key={link.href} asChild>
                    <Link
                      href={link.href}
                      className="flex min-h-12 items-center border-b text-lg"
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
