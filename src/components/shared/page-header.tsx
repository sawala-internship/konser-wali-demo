import type { Route } from 'next'
import Link from 'next/link'
import { ArrowLeftIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

interface PageHeaderProps {
  title: string
  detail: string
  backHref: Route
  backLabel: string
  children?: React.ReactNode
}

/** Header halaman dalam: tombol kembali, judul pendek, dan satu hal di kanan. */
export function PageHeader({
  title,
  detail,
  backHref,
  backLabel,
  children,
}: PageHeaderProps) {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-2 px-4 md:h-18 md:gap-4 md:px-8">
        <Button asChild variant="outline" size="icon">
          <Link href={backHref} aria-label={backLabel}>
            <ArrowLeftIcon />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg leading-6 font-semibold">{title}</p>
          <p className="truncate font-mono text-xs text-muted-foreground">
            {detail}
          </p>
        </div>
        {children}
      </div>
    </header>
  )
}
