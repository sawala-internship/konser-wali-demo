'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface PaymentStatusCardProps {
  icon: LucideIcon
  tone: 'muted' | 'destructive'
  title: string
  description: string
  children?: ReactNode
  /** Pindahkan fokus ke judul saat kartu muncul. */
  focusOnMount?: boolean
  className?: string
}

/**
 * Kartu kondisi selain form (PRD "Kondisi selain form"): latar Card, garis
 * tepi, radius 16 px, padding 24 px. Isinya ikon, judul, penjelasan, tombol.
 */
export function PaymentStatusCard({
  icon: Icon,
  tone,
  title,
  description,
  children,
  focusOnMount = false,
  className,
}: PaymentStatusCardProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (focusOnMount) titleRef.current?.focus()
  }, [focusOnMount])

  return (
    <Card className={className}>
      <CardHeader className="gap-3">
        <Icon
          aria-hidden
          className={cn(
            'size-6',
            tone === 'destructive'
              ? 'text-destructive'
              : 'text-muted-foreground',
          )}
        />
        <CardTitle className="text-lg">
          <h2
            ref={titleRef}
            tabIndex={-1}
            className="rounded-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {title}
          </h2>
        </CardTitle>
        <CardDescription className="text-base">{description}</CardDescription>
      </CardHeader>
      {children ? (
        <CardFooter className="flex-wrap gap-3">{children}</CardFooter>
      ) : null}
    </Card>
  )
}
