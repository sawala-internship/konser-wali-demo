import { ArrowLeft, CircleCheck } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'

import { successCopy } from '../data/success-copy'

export function SuccessHero({ orderId }: { orderId: string }) {
  return (
    <section
      aria-labelledby="judul-berhasil"
      className="mx-auto flex max-w-xl flex-col items-center gap-2 text-center md:max-w-2xl"
    >
      <div className="flex size-14 items-center justify-center rounded-full border border-success bg-card">
        <CircleCheck
          aria-hidden="true"
          className="size-8 fill-success text-card"
        />
      </div>
      <h1
        id="judul-berhasil"
        className="text-2xl font-medium tracking-tight text-balance md:text-[32px] md:leading-[38px]"
      >
        {successCopy.title}
      </h1>
      <p className="text-pretty text-muted-foreground">
        {successCopy.subtitle}
      </p>
      <p className="inline-flex flex-wrap items-center justify-center gap-1 rounded-md border bg-card px-4 py-1">
        <span className="text-sm text-muted-foreground">
          {successCopy.orderNumberLabel}
        </span>
        <span className="font-mono text-sm font-medium text-foreground">
          {orderId}
        </span>
      </p>
      <Button variant="outline" asChild className="mt-1 print:hidden">
        <Link href="/#jadwal">
          <ArrowLeft aria-hidden="true" />
          {successCopy.backHome}
        </Link>
      </Button>
    </section>
  )
}
