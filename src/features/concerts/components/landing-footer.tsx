import { landingCopy } from '../data/highlights'

/** Footer halaman landing berisi info penyelenggara, kontak, dan daftar item pendukung. */
export function LandingFooter() {
  const { footer } = landingCopy

  return (
    <footer className="border-t bg-card py-8">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center md:px-8">
        <div className="flex flex-col gap-1">
          <p className="text-lg font-semibold text-foreground">
            {footer.title}
          </p>
          <p className="text-sm text-muted-foreground">{footer.organizer}</p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 md:gap-x-6">
          {footer.pendingLinks.map((label) => (
            <span
              key={label}
              title="Halaman belum tersedia"
              className="inline-flex min-h-11 items-center text-sm text-muted-foreground"
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </footer>
  )
}
