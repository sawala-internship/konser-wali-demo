import type { Metadata } from 'next'

import { SuccessPage } from '@/features/orders'

export const metadata: Metadata = { title: 'Tiketmu aman' }

export default function Page() {
  return <SuccessPage />
}
