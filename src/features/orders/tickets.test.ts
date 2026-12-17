import { describe, expect, it } from 'vitest'

import { concerts } from '@/features/concerts'

import type { Order } from './order-store'
import { getCalendarFile, getShareUrl, getTickets } from './tickets'

const jakarta = concerts[0]!
const order: Order = {
  id: 'WALI-260614-8921',
  concertSlug: 'jakarta',
  selection: { festival: 2, 'tribun-vip': 1 },
  holdUntil: 0,
  status: 'paid',
}

describe('e-ticket', () => {
  it('membuat satu kode berbeda untuk setiap tiket', () => {
    const codes = getTickets(order, jakarta).map((ticket) => ticket.code)
    expect(codes).toEqual([
      'WALI-260614-8921-A',
      'WALI-260614-8921-B',
      'WALI-260614-8921-C',
    ])
  })

  it('menulis jam mulai konser ke kalender', () => {
    expect(getCalendarFile(order, jakarta)).toContain(
      'DTSTART;TZID=Asia/Jakarta:20260614T200000',
    )
  })

  it('tidak membagikan kode tiket ke WhatsApp', () => {
    expect(getShareUrl(jakarta)).not.toContain(order.id)
  })
})
