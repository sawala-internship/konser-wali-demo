export type StockStatus = 'available' | 'low' | 'sold-out'

export interface TicketCategory {
  id: string
  name: string
  price: number
  description: string
  status: StockStatus
}

export interface Concert {
  slug: string
  city: string
  title: string
  summary: string
  /** Tanggal lokal venue, format YYYY-MM-DD. */
  date: string
  gateTime: string
  startTime: string
  venue: { name: string; address: string; mapUrl: string }
  status: StockStatus
  categories: TicketCategory[]
}

export interface Faq {
  id: string
  question: string
  answer: string
}
