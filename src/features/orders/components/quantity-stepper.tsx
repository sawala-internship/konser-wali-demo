'use client'

import { useEffect, useRef } from 'react'
import { Minus, Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { detailCopy } from '@/features/concerts'

import { countTickets, MAX_TICKETS } from '../rules'
import { useTicketSelection } from './ticket-selection'

/**
 * Tombol kurang dan tambah untuk satu kategori. Kalau tombol yang sedang
 * difokus menjadi nonaktif, fokus dipindah ke tombol pasangannya supaya
 * pengguna keyboard tidak kehilangan posisinya.
 */
export function QuantityStepper({
  categoryId,
  categoryName,
}: {
  categoryId: string
  categoryName: string
}) {
  const { selection, atLimit, change } = useTicketSelection()
  const { tickets } = detailCopy
  const quantity = selection[categoryId] ?? 0
  const decreaseRef = useRef<HTMLButtonElement>(null)
  const increaseRef = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef<'decrease' | 'increase' | null>(null)

  useEffect(() => {
    const target = pendingFocus.current
    if (!target) return
    pendingFocus.current = null
    if (target === 'decrease') decreaseRef.current?.focus()
    else increaseRef.current?.focus()
  })

  return (
    <div
      role="group"
      aria-label={tickets.quantityGroup(categoryName)}
      className="flex items-center gap-2"
    >
      <Button
        ref={decreaseRef}
        type="button"
        variant="outline"
        size="icon"
        aria-label={tickets.decrease(categoryName)}
        disabled={quantity === 0}
        onClick={() => {
          const next = change(categoryId, -1)
          if ((next[categoryId] ?? 0) === 0) pendingFocus.current = 'increase'
        }}
      >
        <Minus aria-hidden="true" />
      </Button>
      <output
        aria-live="polite"
        className="w-7 text-center text-sm font-medium text-foreground tabular-nums"
      >
        {quantity}
      </output>
      <Button
        ref={increaseRef}
        type="button"
        variant="outline"
        size="icon"
        aria-label={tickets.increase(categoryName)}
        disabled={atLimit}
        onClick={() => {
          const next = change(categoryId, 1)
          if (countTickets(next) >= MAX_TICKETS) {
            pendingFocus.current = 'decrease'
          }
        }}
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  )
}
