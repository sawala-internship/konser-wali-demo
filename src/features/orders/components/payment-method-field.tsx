'use client'

import { Landmark, QrCode, Wallet } from 'lucide-react'
import { Controller, type Control } from 'react-hook-form'

import { Field, FieldLabel } from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

import type { BuyerValues } from '../buyer.schema'
import { paymentCopy } from '../data/payment-copy'

const icons = {
  qris: QrCode,
  'virtual-account': Landmark,
  'e-wallet': Wallet,
} satisfies Record<BuyerValues['paymentMethod'], unknown>

export const PAYMENT_METHOD_SECTION_ID = 'cara-bayar'

export function paymentMethodItemId(value: BuyerValues['paymentMethod']) {
  return `cara-bayar-${value}`
}

/** Pilihan cara bayar, judul dan ikon saja (keputusan A8). */
export function PaymentMethodField({
  control,
}: {
  control: Control<BuyerValues>
}) {
  const headingId = `${PAYMENT_METHOD_SECTION_ID}-judul`

  return (
    <section
      id={PAYMENT_METHOD_SECTION_ID}
      aria-labelledby={headingId}
      className="flex scroll-mt-32 flex-col gap-4"
    >
      <h2
        id={headingId}
        className="text-2xl font-medium tracking-tight md:text-[32px] md:leading-[1.2]"
      >
        {paymentCopy.method.title}
      </h2>
      <Controller
        control={control}
        name="paymentMethod"
        render={({ field }) => (
          <RadioGroup
            name={field.name}
            value={field.value}
            onValueChange={field.onChange}
            aria-labelledby={headingId}
            className="gap-2"
          >
            {paymentCopy.method.options.map((option) => {
              const Icon = icons[option.value]
              const id = paymentMethodItemId(option.value)
              return (
                <FieldLabel key={option.value} htmlFor={id}>
                  <Field orientation="horizontal" className="min-h-16 gap-4">
                    {/* axe tidak membaca <label> untuk <button>, jadi namanya
                        juga ditautkan lewat aria-labelledby. */}
                    <RadioGroupItem
                      value={option.value}
                      id={id}
                      aria-labelledby={`${id}-nama`}
                    />
                    <span
                      id={`${id}-nama`}
                      className="flex-1 text-lg font-semibold"
                    >
                      {option.label}
                    </span>
                    <Icon
                      aria-hidden
                      className="size-5 text-muted-foreground"
                    />
                  </Field>
                </FieldLabel>
              )
            })}
          </RadioGroup>
        )}
      />
    </section>
  )
}
