import type { Metadata } from 'next'

import { Providers } from '@/components/providers'
import { PracticeNotice } from '@/components/shared/practice-notice'
import { site } from '@/config/site'

import './globals.css'

export const metadata: Metadata = {
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  robots: { index: false, follow: false },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className="dark" suppressHydrationWarning>
      <body className="flex min-h-svh flex-col">
        <Providers>
          <a
            href="#konten"
            className="fixed top-2 left-2 z-50 -translate-y-24 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:translate-y-0"
          >
            Lewati ke konten
          </a>
          <div className="flex-1">{children}</div>
          <PracticeNotice />
        </Providers>
      </body>
    </html>
  )
}
