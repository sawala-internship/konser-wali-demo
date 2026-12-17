import { QRCodeSVG } from 'qrcode.react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import type { Concert } from '@/features/concerts'
import { formatDate } from '@/lib/format'

import type { Ticket } from '../tickets'

interface TicketCardProps {
  ticket: Ticket
  position: string
  concert: Concert
  holder: string
}

export function TicketCard({
  ticket,
  position,
  concert,
  holder,
}: TicketCardProps) {
  return (
    <Card className="break-inside-avoid">
      <CardContent className="grid gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-brand">{position}</p>
            <h3 className="text-lg leading-6 font-semibold">
              {ticket.category}
            </h3>
            <p className="text-sm text-muted-foreground">
              {concert.title} · {formatDate(concert.date)}
            </p>
          </div>
          <Badge variant="success" className="py-1">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-current"
            />
            Lunas
          </Badge>
        </div>
        <Separator />
        <div className="grid justify-items-center gap-2 py-2">
          <QRCodeSVG
            value={ticket.code}
            size={172}
            marginSize={3}
            title={`Kode QR ${ticket.code}`}
            className="rounded-lg"
          />
          <p className="font-mono text-sm">{ticket.code}</p>
        </div>
        <Separator />
        <p className="flex justify-between gap-4 text-sm">
          <span className="text-muted-foreground">Pemegang</span>
          <span className="text-right wrap-anywhere">{holder}</span>
        </p>
      </CardContent>
    </Card>
  )
}
