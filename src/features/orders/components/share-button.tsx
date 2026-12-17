'use client'

import { Share2Icon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

export function ShareButton({ title }: { title: string }) {
  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      toast.success('Tautannya sudah disalin.')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      toast.error('Belum bisa dibagikan. Salin alamat halamannya, ya.')
    }
  }

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label="Bagikan konser ini"
      onClick={share}
    >
      <Share2Icon />
    </Button>
  )
}
