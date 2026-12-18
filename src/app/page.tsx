import {
  ConcertFaq,
  ConcertHighlights,
  ConcertSchedule,
  LandingFooter,
  LandingHero,
  LandingNavbar,
} from '@/features/concerts'

export default function Page() {
  return (
    <>
      <LandingNavbar />
      <main id="konten">
        <LandingHero />
        <ConcertSchedule />
        <ConcertHighlights />
        <ConcertFaq />
      </main>
      <LandingFooter />
    </>
  )
}
