import type { Metadata } from 'next'

import { PaymentPage } from '@/features/orders'

export const metadata: Metadata = { title: 'Pembayaran' }

interface PageProps {
  searchParams: Promise<{ simulasi?: string | string[] }>
}

export default async function Page({ searchParams }: PageProps) {
  const { simulasi } = await searchParams
  return <PaymentPage simulateFailure={simulasi === 'gagal'} />
}
