import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import {
  concerts,
  EventHeader,
  EventOverview,
  EventTerms,
  getConcert,
  VenueMap,
} from '@/features/concerts'
import {
  OrderSummary,
  TicketCategories,
  TicketSelectionProvider,
} from '@/features/orders'

/** Hanya kota yang ada di data. Slug lain langsung 404. */
export const dynamicParams = false

export function generateStaticParams() {
  return concerts.map((concert) => ({ slug: concert.slug }))
}

export async function generateMetadata({
  params,
}: PageProps<'/konser/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const concert = getConcert(slug)
  return concert ? { title: concert.title } : {}
}

export default async function Page({ params }: PageProps<'/konser/[slug]'>) {
  const { slug } = await params
  const concert = getConcert(slug)
  if (!concert) notFound()

  return (
    <>
      <EventHeader concert={concert} />
      <TicketSelectionProvider concert={concert}>
        <div className="mx-auto max-w-[1200px] lg:grid lg:grid-cols-12 lg:items-start lg:gap-8 lg:px-8 lg:py-8">
          <main
            id="konten"
            className="flex flex-col gap-8 px-4 pt-6 pb-8 md:px-8 lg:col-span-7 lg:p-0 [&_:is(a,button)]:scroll-mt-20 [&_:is(a,button)]:scroll-mb-24"
          >
            <EventOverview concert={concert} />
            <TicketCategories
              map={
                <VenueMap
                  categories={concert.categories}
                  className="lg:hidden"
                />
              }
            />
            <EventTerms />
          </main>
          {/* `contents` menjaga bar ringkasan tetap menempel di bawah layar HP. */}
          <div className="contents lg:sticky lg:top-24 lg:col-span-5 lg:flex lg:flex-col lg:gap-4">
            <VenueMap
              categories={concert.categories}
              className="hidden lg:block"
            />
            <OrderSummary className="lg:self-stretch" />
          </div>
        </div>
      </TicketSelectionProvider>
    </>
  )
}
