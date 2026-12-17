'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeftIcon,
  CalendarPlusIcon,
  CircleCheckIcon,
  DoorOpenIcon,
  DownloadIcon,
  IdCardIcon,
  ScanQrCodeIcon,
  Share2Icon,
  ShieldIcon,
} from 'lucide-react'

import { Brand } from '@/components/shared/brand'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getConcert, type Concert } from '@/features/concerts'

import type { Order } from '../order-store'
import { getCalendarFile, getShareUrl, getTickets } from '../tickets'
import { useOrder } from '../use-order'
import { NoOrder, PaymentSkeleton } from './payment-page'
import { TicketCard } from './ticket-card'

export function SuccessPage() {
  const router = useRouter()
  const order = useOrder()
  const isWaiting = order?.status === 'waiting'

  useEffect(() => {
    if (isWaiting) router.replace('/pembayaran')
  }, [isWaiting, router])

  if (order === undefined || isWaiting) return <PaymentSkeleton />
  const concert = order ? getConcert(order.concertSlug) : undefined
  if (!order || !concert) return <NoOrder />
  return <PaidOrder order={order} concert={concert} />
}

function downloadCalendar(order: Order, concert: Concert) {
  const file = new Blob([getCalendarFile(order, concert)], {
    type: 'text/calendar',
  })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = `${order.id}.ics`
  link.click()
  URL.revokeObjectURL(url)
}

function PaidOrder({ order, concert }: { order: Order; concert: Concert }) {
  const tickets = getTickets(order, concert)
  const guide = [
    {
      icon: DoorOpenIcon,
      title: `Open gate ${concert.gateTime}`,
      text: `Datang lebih awal biar santai. Panggung utama Wali mulai pukul ${concert.startTime} WIB.`,
    },
    {
      icon: IdCardIcon,
      title: 'Bawa identitas',
      text: 'Siapkan KTP, SIM, atau kartu pelajar asli sesuai nama yang terdaftar di e-ticket.',
    },
    {
      icon: ScanQrCodeIcon,
      title: 'Tukar gelang',
      text: 'Tunjukkan QR ini untuk ditukar gelang masuk mulai pukul 14.00 WIB di loket venue.',
    },
  ]

  return (
    <>
      <header className="border-b print:hidden">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center px-4 md:h-18 md:px-8">
          <Brand />
        </div>
      </header>
      <main
        id="konten"
        className="mx-auto grid max-w-[1200px] gap-8 px-4 py-6 md:px-8 md:py-12"
      >
        <div className="grid justify-items-center gap-3 text-center print:hidden">
          <CircleCheckIcon
            aria-hidden="true"
            strokeWidth={1.5}
            className="size-14 text-success"
          />
          <div>
            <h1 className="text-2xl font-medium tracking-tight md:text-[32px]">
              Yeay, tiketmu aman!
            </h1>
            <p className="mt-1 text-muted-foreground">
              E-ticket juga udah meluncur ke emailmu.
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            No. Pesanan:{' '}
            <span className="font-mono text-foreground">{order.id}</span>
          </p>
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeftIcon /> Kembali ke Beranda
            </Link>
          </Button>
        </div>

        <Alert variant="brand" role="note" className="print:hidden">
          <ShieldIcon aria-hidden="true" />
          <AlertDescription className="text-foreground">
            Jangan pamer QR di medsos, ya. Nanti dipakai orang lain.
          </AlertDescription>
        </Alert>

        <section aria-labelledby="tiket-judul">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="tiket-judul" className="text-lg font-semibold">
              E-Ticket Kamu ({tickets.length} Tiket)
            </h2>
            <p className="text-sm text-muted-foreground">1 QR = 1× masuk</p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 md:gap-6">
            {tickets.map((ticket, index) => (
              <TicketCard
                key={ticket.code}
                ticket={ticket}
                position={`TIKET ${index + 1} DARI ${tickets.length}`}
                concert={concert}
                holder={order.buyerName ?? 'Pembeli'}
              />
            ))}
          </div>
        </section>

        <div className="grid gap-2 md:grid-cols-3 print:hidden">
          <Button onClick={() => window.print()}>
            <DownloadIcon /> Download E-Ticket
          </Button>
          <Button
            variant="outline"
            onClick={() => downloadCalendar(order, concert)}
          >
            <CalendarPlusIcon /> Simpan ke Kalender
          </Button>
          <Button asChild variant="outline">
            <a
              href={getShareUrl(concert)}
              target="_blank"
              rel="noreferrer"
              aria-label="Bagikan ke WhatsApp, buka tab baru"
            >
              <Share2Icon /> Bagikan ke WhatsApp
            </a>
          </Button>
        </div>

        <section aria-labelledby="panduan-judul" className="print:hidden">
          <h2
            id="panduan-judul"
            className="text-2xl font-medium tracking-tight"
          >
            Panduan hari-H
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3 md:gap-6">
            {guide.map(({ icon: Icon, title, text }) => (
              <Card key={title}>
                <CardContent>
                  <Icon aria-hidden="true" className="size-5 text-brand" />
                  <h3 className="mt-2 text-lg leading-6 font-semibold">
                    {title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </>
  )
}
