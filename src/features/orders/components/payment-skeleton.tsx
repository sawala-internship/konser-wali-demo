import { Skeleton } from '@/components/ui/skeleton'

import { paymentCopy } from '../data/payment-copy'

/** Kondisi memuat: bentuk kartu tanpa teks palsu. */
export function PaymentSkeleton() {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
      <p className="sr-only">{paymentCopy.loading}</p>
      <div className="flex flex-col gap-4 lg:col-span-7">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-full max-w-md" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
      <div className="lg:col-span-5">
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  )
}
