import Link from 'next/link'

export function Brand() {
  return (
    <Link
      href="/"
      className="flex min-h-11 items-center gap-2 rounded-md text-lg font-semibold"
    >
      <span aria-hidden="true" className="size-2.5 rounded-full bg-brand" />
      WALI LIVE
    </Link>
  )
}
