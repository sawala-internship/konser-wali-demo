import type { ReactNode } from 'react'

import { formatRupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

import { paymentCopy } from '../data/payment-copy'

/**
 * Bar bawah di HP: total tagihan dan tombol bayar. Menempel di bawah layar
 * selama halaman digulir, lalu berhenti di akhir konten supaya keterangan
 * latihan di bawah halaman tidak tertutup.
 */
export function PayBar({
  total,
  children,
  className,
}: {
  total: number
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('sticky bottom-0 z-30 border-t bg-card', className)}>
      <div className="mx-auto flex min-h-[76px] max-w-[1200px] items-center justify-between gap-4 px-4 py-2 md:px-8">
        <p className="flex min-w-0 flex-col">
          <span className="text-sm text-muted-foreground">
            {paymentCopy.payBar.total}
          </span>
          <span className="text-lg font-semibold tabular-nums">
            {formatRupiah(total)}
          </span>
        </p>
        {children}
      </div>
    </div>
  )
}
