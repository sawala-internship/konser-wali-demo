import { QRCodeSVG } from 'qrcode.react'

import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

import { successCopy } from '../data/success-copy'
import type { Ticket } from '../tickets'

interface TicketCardProps {
  ticket: Ticket
  /** Contoh: "Wali Live in Jakarta · 14 Jun 2026". */
  eventLabel: string
}

export function TicketCard({ ticket, eventLabel }: TicketCardProps) {
  const { tickets } = successCopy

  return (
    <Card className="h-full justify-between gap-4 print:break-inside-avoid">
      <CardHeader>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {tickets.label(ticket.index, ticket.total)}
          </span>
          <CardTitle>
            <h3 className="text-lg leading-6">{ticket.categoryName}</h3>
          </CardTitle>
          <CardDescription>{eventLabel}</CardDescription>
        </div>
        <CardAction>
          <Badge variant="success">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-success"
            />
            {tickets.paid}
          </Badge>
        </CardAction>
      </CardHeader>
      <div className="px-6">
        <Separator />
      </div>
      <CardContent className="flex flex-col items-center gap-2 py-2">
        <div className="rounded-md bg-foreground p-4 text-background print:border print:bg-background print:text-foreground">
          <QRCodeSVG
            value={ticket.code}
            size={140}
            level="M"
            marginSize={2}
            bgColor="transparent"
            fgColor="currentColor"
            role="img"
            aria-label={tickets.qrLabel(
              ticket.index,
              ticket.total,
              ticket.code,
            )}
          />
        </div>
        <span className="font-mono text-sm font-medium text-foreground">
          {ticket.code}
        </span>
      </CardContent>
      {ticket.holderName ? (
        <>
          <div className="px-6">
            <Separator />
          </div>
          <CardFooter className="justify-between gap-2 text-sm">
            <span className="text-muted-foreground">{tickets.holder}</span>
            <span className="text-right text-foreground">
              {ticket.holderName}
            </span>
          </CardFooter>
        </>
      ) : null}
    </Card>
  )
}
