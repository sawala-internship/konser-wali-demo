'use client'

import Link from 'next/link'

import { successCopy } from '../data/success-copy'
import { useOrder } from '../use-order'

/** Header halaman berhasil: logo dan nomor pesanan yang sudah lunas. */
export function SuccessHeader() {
  const order = useOrder()
  const orderId = order?.status === 'paid' ? order.id : null

  return (
    <header className="sticky top-0 z-40 border-b bg-background print:hidden">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 px-4 md:h-[72px] md:px-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-md focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-full bg-brand"
          />
          <span className="text-lg font-semibold tracking-tight text-foreground">
            {successCopy.brand}
          </span>
        </Link>
        {orderId ? (
          <p className="rounded-md border bg-card px-2 py-1 font-mono text-xs text-muted-foreground md:px-4">
            <span className="sr-only">{successCopy.orderNumberLabel} </span>#
            {orderId}
          </p>
        ) : null}
      </div>
    </header>
  )
}
