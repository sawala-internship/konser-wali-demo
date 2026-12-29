'use client'

import { createContext, useContext, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

import type { Concert } from '@/features/concerts'

import { OrderError, requestOrder } from '../order-store'
import {
  changeQuantity,
  countTickets,
  getOrderSummary,
  MAX_TICKETS,
  type Selection,
} from '../rules'

type SubmitStatus = 'idle' | 'submitting' | 'sold-out' | 'error'

interface TicketSelectionValue {
  concert: Concert
  selection: Selection
  ticketCount: number
  ticketTotal: number
  atLimit: boolean
  hasAvailableCategory: boolean
  canSubmit: boolean
  status: SubmitStatus
  change: (categoryId: string, change: 1 | -1) => Selection
  submit: () => Promise<void>
}

const TicketSelectionContext = createContext<TicketSelectionValue | null>(null)

export function useTicketSelection() {
  const value = useContext(TicketSelectionContext)
  if (!value) {
    throw new Error(
      'useTicketSelection harus dipakai di dalam TicketSelectionProvider.',
    )
  }
  return value
}

/**
 * Menyimpan pilihan tiket satu kota. Pilihan selalu mulai kosong; pesanan lama
 * di sessionStorage tidak dipulihkan dan ditimpa saat "Lanjut Bayar".
 */
export function TicketSelectionProvider({
  concert,
  children,
}: {
  concert: Concert
  children: React.ReactNode
}) {
  const router = useRouter()
  const [selection, setSelection] = useState<Selection>({})
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const submitting = useRef(false)

  const value = useMemo<TicketSelectionValue>(() => {
    const summary = getOrderSummary(concert, selection)
    const ticketCount = countTickets(selection)
    const canSubmit = summary.lines.length > 0 && status !== 'submitting'

    return {
      concert,
      selection,
      ticketCount,
      ticketTotal: summary.ticketTotal,
      atLimit: ticketCount >= MAX_TICKETS,
      hasAvailableCategory: concert.categories.some(
        (category) => category.status !== 'sold-out',
      ),
      canSubmit,
      status,
      change(categoryId, change) {
        const next = changeQuantity(concert, selection, categoryId, change)
        setSelection(next)
        if (status !== 'submitting') setStatus('idle')
        return next
      },
      async submit() {
        if (submitting.current || summary.lines.length === 0) return
        submitting.current = true
        setStatus('submitting')
        const tickets = Object.fromEntries(
          summary.lines.map((line) => [line.categoryId, line.quantity]),
        )
        try {
          await requestOrder(concert, tickets)
        } catch (error) {
          submitting.current = false
          const soldOut =
            error instanceof OrderError && error.message === 'SOLD_OUT'
          setStatus(soldOut ? 'sold-out' : 'error')
          return
        }
        router.push('/pembayaran')
      },
    }
  }, [concert, selection, status, router])

  return (
    <TicketSelectionContext.Provider value={value}>
      {children}
    </TicketSelectionContext.Provider>
  )
}
