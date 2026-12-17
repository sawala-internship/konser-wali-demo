import { PageHeader } from '@/components/shared/page-header'
import { FaqList, terms, type Concert } from '@/features/concerts'
import { formatDate } from '@/lib/format'

import { EventInfo } from './event-info'
import { ShareButton } from './share-button'
import { TicketPicker } from './ticket-picker'

export function EventPage({ concert }: { concert: Concert }) {
  return (
    <>
      <PageHeader
        title={concert.title}
        detail={formatDate(concert.date)}
        backHref="/#jadwal"
        backLabel="Kembali ke jadwal"
      >
        <ShareButton title={concert.title} />
      </PageHeader>
      <TicketPicker
        concert={concert}
        info={<EventInfo concert={concert} />}
        terms={
          <section id="syarat" aria-labelledby="syarat-judul">
            <h2
              id="syarat-judul"
              className="mb-4 text-2xl font-medium tracking-tight"
            >
              Syarat sebelum beli
            </h2>
            <FaqList items={terms} />
          </section>
        }
      />
    </>
  )
}
