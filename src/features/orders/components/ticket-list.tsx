import { successCopy } from '../data/success-copy'
import type { Ticket } from '../tickets'
import { TicketCard } from './ticket-card'

interface TicketListProps {
  tickets: Ticket[]
  eventLabel: string
}

export function TicketList({ tickets, eventLabel }: TicketListProps) {
  return (
    <section
      aria-labelledby="judul-tiket"
      className="mx-auto flex w-full max-w-3xl flex-col gap-4 md:max-w-4xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="judul-tiket" className="text-lg font-semibold">
          {successCopy.tickets.heading(tickets.length)}
        </h2>
        <p className="text-sm text-muted-foreground">
          {successCopy.tickets.rule}
        </p>
      </div>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 print:block">
        {tickets.map((ticket) => (
          <li
            key={ticket.code}
            className="print:break-after-page print:last:break-after-auto"
          >
            <TicketCard ticket={ticket} eventLabel={eventLabel} />
          </li>
        ))}
      </ul>
    </section>
  )
}
