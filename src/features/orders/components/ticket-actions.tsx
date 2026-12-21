'use client'

import { CalendarPlus, Download, Share2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { Concert } from '@/features/concerts'

import { buildCalendarFile, getCalendarFileName } from '../calendar'
import { successCopy } from '../data/success-copy'
import type { Order } from '../order-store'
import { buildWhatsAppShareUrl } from '../share'

interface TicketActionsProps {
  concert: Concert
  order: Order
}

function downloadCalendar(concert: Concert, order: Order) {
  const file = new Blob([buildCalendarFile(concert, order)], {
    type: 'text/calendar;charset=utf-8',
  })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = getCalendarFileName(concert)
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function TicketActions({ concert, order }: TicketActionsProps) {
  const { actions } = successCopy
  const shareUrl = buildWhatsAppShareUrl(concert, window.location.origin)

  return (
    <section
      aria-label={actions.label}
      className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-2 sm:grid-cols-2 md:max-w-4xl md:grid-cols-3 md:gap-4 print:hidden"
    >
      <Button
        type="button"
        className="w-full sm:col-span-2 md:col-span-1"
        onClick={() => window.print()}
      >
        <Download aria-hidden="true" />
        {actions.download}
      </Button>
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => downloadCalendar(concert, order)}
      >
        <CalendarPlus aria-hidden="true" />
        {actions.calendar}
      </Button>
      <Button variant="outline" asChild className="w-full">
        <a href={shareUrl} target="_blank" rel="noopener noreferrer">
          <Share2 aria-hidden="true" />
          {actions.share}
          <span className="sr-only"> {actions.newTab}</span>
        </a>
      </Button>
    </section>
  )
}
