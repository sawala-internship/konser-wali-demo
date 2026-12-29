import type { Metadata } from 'next'

import { PaymentPage } from '@/features/orders'

export const metadata: Metadata = { title: 'Pembayaran' }

export default async function Page(props: PageProps<'/pembayaran'>) {
  const { simulasi } = await props.searchParams
  return <PaymentPage simulateFailure={simulasi === 'gagal'} />
}
