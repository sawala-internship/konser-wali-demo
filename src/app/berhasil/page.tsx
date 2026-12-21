import type { Metadata } from 'next'

import { OrderSuccess, SuccessHeader } from '@/features/orders'

export const metadata: Metadata = {
  title: 'Tiketmu aman',
}

export default function Page() {
  return (
    <>
      <SuccessHeader />
      <main
        id="konten"
        className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-6 md:px-8 md:py-8"
      >
        <OrderSuccess />
      </main>
    </>
  )
}
