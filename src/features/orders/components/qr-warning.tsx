import { ShieldAlert } from 'lucide-react'

import { Alert, AlertDescription } from '@/components/ui/alert'

import { successCopy } from '../data/success-copy'

/** Peringatan statis, jadi `note`, bukan `alert` yang dibacakan paksa. */
export function QrWarning() {
  return (
    <Alert
      variant="brand"
      role="note"
      className="mx-auto max-w-3xl md:max-w-4xl"
    >
      <ShieldAlert aria-hidden="true" />
      <AlertDescription>{successCopy.qrWarning}</AlertDescription>
    </Alert>
  )
}
