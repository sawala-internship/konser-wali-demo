'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRightIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { Concert } from '@/features/concerts'
import { formatRupiah } from '@/lib/format'

import { createOrder } from '../order-store'
import {
  changeQuantity,
  countTickets,
  getOrderSummary,
  MAX_TICKETS,
  type Selection,
} from '../rules'
import { StageMap } from './stage-map'
import { TicketCategoryCard } from './ticket-category-card'

interface TicketPickerProps {
  concert: Concert
  /** Info konser, di atas pilihan tiket pada HP dan di kiri pada desktop. */
  info: React.ReactNode
  terms: React.ReactNode
}

function getHint(count: number) {
  if (count === 0) return 'Pilih tiketnya dulu, ya.'
  if (count >= MAX_TICKETS)
    return 'Maksimal 4 tiket per orang, biar yang lain kebagian.'
  return `${count} tiket dipilih`
}

export function TicketPicker({ concert, info, terms }: TicketPickerProps) {
  const router = useRouter()
  const [selection, setSelection] = useState<Selection>({})
  const count = countTickets(selection)
  const summary = getOrderSummary(concert, selection)

  function handleContinue() {
    createOrder(concert, selection)
    router.push('/pembayaran')
  }

  return (
    <>
      <main
        id="konten"
        className="mx-auto grid max-w-[1200px] gap-8 px-4 py-6 md:px-8 lg:grid-cols-2 lg:items-start lg:gap-12 lg:py-12"
      >
        <div className="min-w-0">{info}</div>
        <section
          aria-labelledby="tiket-judul"
          className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <h2 id="tiket-judul" className="text-2xl font-medium tracking-tight">
            Mau nonton dari mana?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pilih kategori dan jumlah tiket (maksimal {MAX_TICKETS} tiket per
            transaksi).
          </p>
          <div className="mt-4 grid gap-4">
            <StageMap concert={concert} />
            {concert.categories.map((category) => (
              <TicketCategoryCard
                key={category.id}
                category={category}
                quantity={selection[category.id] ?? 0}
                isFull={count >= MAX_TICKETS}
                onChange={(change) =>
                  setSelection((current) =>
                    changeQuantity(concert, current, category.id, change),
                  )
                }
              />
            ))}
          </div>
        </section>
        <div className="min-w-0">{terms}</div>
      </main>

      <section
        aria-label="Pilihanmu"
        className="sticky bottom-0 z-10 border-t bg-background"
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3 md:px-8">
          <div className="min-w-0">
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {getHint(count)}
            </p>
            <p className="font-mono text-lg">
              {formatRupiah(summary.ticketTotal)}
            </p>
          </div>
          <Button disabled={count === 0} onClick={handleContinue}>
            Lanjut Bayar <ArrowRightIcon />
          </Button>
        </div>
      </section>
    </>
  )
}
