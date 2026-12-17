import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon, ClockIcon, ListMusicIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

import { concerts } from '../data/concerts'
import { faqs } from '../data/faqs'
import { ConcertCard } from './concert-card'
import { FaqList } from './faq-list'
import { LandingHeader } from './landing-header'

const highlights = [
  {
    title: 'Setlist Lagu Andalan',
    icon: ListMusicIcon,
    text: 'Cari Jodoh, Baik Baik Sayang, Dik, Yank, Nenekku Pahlawanku, hingga Tomat dibawakan langsung bareng Parawali.',
  },
  {
    title: 'Lineup & Jam Pintu',
    icon: ClockIcon,
    text: 'Open gate pukul 16.30 WIB, penampilan pembuka pukul 18.45 WIB, dan panggung utama Wali mulai pukul 20.00 WIB.',
  },
]

export function LandingPage() {
  return (
    <>
      <LandingHeader />
      <main id="konten">
        <section className="mx-auto grid max-w-[1200px] gap-6 px-4 py-6 pb-12 md:grid-cols-2 md:items-center md:gap-12 md:px-8 md:py-24">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl border md:order-last md:aspect-[3/2]">
            <Image
              src="/images/panggung.jpg"
              alt="Tiga musisi di atas panggung dengan lampu biru dan merah"
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
            <p className="absolute bottom-3 left-3 rounded-md border bg-background px-2 py-1 font-mono text-sm">
              TUR 2026 · {concerts.length} KOTA
            </p>
          </div>
          <div>
            <h1 className="text-4xl leading-[1.1] tracking-tight md:text-[56px]">
              Nyanyi bareng
              <br />
              Wali, yuk!
            </h1>
            <p className="mt-4 text-muted-foreground">
              Ajak teman, siapin suara. Tiketnya tinggal klik.
            </p>
            <div className="mt-5 flex flex-col items-center gap-2 md:mt-8 md:flex-row md:gap-4">
              <Button asChild className="w-full md:w-auto">
                <Link href="#jadwal">
                  Amankan Tiketku <ArrowRightIcon />
                </Link>
              </Button>
              <p className="text-sm text-muted-foreground">
                Checkout &lt; 3 menit tanpa bikin akun
              </p>
            </div>
          </div>
        </section>

        <Section
          id="jadwal"
          title="Wali mampir ke mana aja?"
          description="Pilih kota terdekatmu. Maksimal 4 tiket per transaksi, e-ticket langsung meluncur ke email."
        >
          <div className="grid gap-4 md:grid-cols-3 md:gap-6">
            {concerts.map((concert) => (
              <ConcertCard key={concert.slug} concert={concert} />
            ))}
          </div>
        </Section>

        <Section
          id="tentang"
          title="Dari Cari Jodoh sampai Baik Baik Sayang, siap karaoke massal?"
          description="Formasi lengkap Wali tampil 90 menit penuh dengan tata panggung spesial tur 2026."
        >
          <div className="grid gap-4 md:grid-cols-2 md:gap-6">
            {highlights.map(({ title, icon: Icon, text }) => (
              <Card key={title}>
                <CardContent>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-lg leading-6 font-semibold">{title}</h3>
                    <Icon
                      aria-hidden="true"
                      className="size-5 shrink-0 text-brand"
                    />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Section>

        <Section
          id="faq"
          title="Masih penasaran?"
          description="Hal-hal yang paling sering ditanyain sebelum beli tiket."
          split
        >
          <FaqList items={faqs} />
        </Section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-8">
          <div>
            <p className="text-lg font-semibold">Ada kendala? Chat kami aja.</p>
            <p className="text-sm text-muted-foreground">
              Diselenggarakan oleh Parawali Live · Nomor WhatsApp menyusul dari
              panitia
            </p>
          </div>
          <nav aria-label="Tautan bawah" className="flex gap-4 text-sm">
            <Link
              href="/pembayaran"
              className="flex min-h-11 items-center rounded-md"
            >
              Cek Pesanan
            </Link>
            <Link
              href="/konser/jakarta#syarat"
              className="flex min-h-11 items-center rounded-md text-muted-foreground"
            >
              Syarat & Ketentuan
            </Link>
          </nav>
        </div>
      </footer>
    </>
  )
}

interface SectionProps {
  id: string
  title: string
  description: string
  /** Judul di kiri dan isi di kanan pada layar lebar. */
  split?: boolean
  children: React.ReactNode
}

function Section({ id, title, description, split, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-judul`} className="border-t">
      <div
        className={cn(
          'mx-auto grid max-w-[1200px] gap-6 px-4 py-12 md:px-8 md:py-24',
          split && 'md:grid-cols-[1fr_2fr] md:gap-12',
        )}
      >
        <div>
          <h2
            id={`${id}-judul`}
            className="text-2xl leading-tight font-medium tracking-tight text-balance md:text-[32px]"
          >
            {title}
          </h2>
          <p className="mt-1 max-w-2xl text-muted-foreground">{description}</p>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  )
}
