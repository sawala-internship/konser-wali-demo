'use client'

import { Button } from '@/components/ui/button'

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main
      id="konten"
      role="alert"
      className="mx-auto flex max-w-lg flex-col items-start gap-4 px-4 py-20"
    >
      <h1 className="text-2xl">Halamannya gagal dimuat</h1>
      <p className="text-muted-foreground">
        Coba muat lagi. Kalau masih gagal, tunggu sebentar lalu ulangi.
      </p>
      <Button onClick={reset}>Coba lagi</Button>
    </main>
  )
}
