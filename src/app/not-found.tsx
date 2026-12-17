import Link from 'next/link'

import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <main
      id="konten"
      className="mx-auto flex max-w-lg flex-col items-start gap-4 px-4 py-20"
    >
      <h1 className="text-2xl">Halamannya nggak ketemu</h1>
      <p className="text-muted-foreground">
        Mungkin alamatnya salah ketik, atau konsernya sudah tidak dijadwalkan.
      </p>
      <Button asChild>
        <Link href="/">Lihat jadwal konser</Link>
      </Button>
    </main>
  )
}
