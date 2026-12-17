import type { LucideIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StatusCardProps {
  icon: LucideIcon
  title: string
  description: string
  tone?: 'neutral' | 'error'
  /** Pakai h1 kalau kartu ini satu-satunya isi halaman. */
  heading?: 'h1' | 'h2'
  children?: React.ReactNode
}

/** Satu kartu untuk semua kondisi selain form: menunggu, gagal, waktu habis, dan kosong. */
export function StatusCard({
  icon: Icon,
  title,
  description,
  tone = 'neutral',
  heading: Heading = 'h2',
  children,
}: StatusCardProps) {
  const isError = tone === 'error'
  return (
    <Card role={isError ? 'alert' : 'status'}>
      <CardContent className="flex flex-col items-start gap-4 sm:flex-row">
        <Icon
          aria-hidden="true"
          className={cn(
            'size-6 shrink-0',
            isError ? 'text-destructive' : 'text-muted-foreground',
          )}
        />
        <div className="flex-1">
          <Heading className="text-lg leading-6 font-semibold">{title}</Heading>
          <p className="mt-1 text-muted-foreground">{description}</p>
          {children ? (
            <div className="mt-4 flex flex-wrap gap-2">{children}</div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
