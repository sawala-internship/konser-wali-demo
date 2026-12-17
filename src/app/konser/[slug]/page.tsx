import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { concerts, getConcert } from '@/features/concerts'
import { EventPage } from '@/features/orders'

interface PageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return concerts.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const concert = getConcert((await params).slug)
  return { title: concert?.title ?? 'Konser tidak ditemukan' }
}

export default async function Page({ params }: PageProps) {
  const concert = getConcert((await params).slug)
  if (!concert) notFound()
  return <EventPage concert={concert} />
}
