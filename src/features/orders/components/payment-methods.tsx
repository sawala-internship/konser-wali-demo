'use client'

import { LandmarkIcon, QrCodeIcon, WalletIcon } from 'lucide-react'
import { Controller, useFormContext } from 'react-hook-form'

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

import type { BuyerValues } from '../buyer.schema'

const methods = [
  {
    value: 'qris',
    title: 'QRIS',
    text: 'Scan pakai aplikasi bank atau e-wallet mana aja',
    icon: QrCodeIcon,
  },
  {
    value: 'virtual-account',
    title: 'Virtual Account',
    text: 'BCA, Mandiri, BNI, BRI — verifikasi otomatis',
    icon: LandmarkIcon,
  },
  {
    value: 'e-wallet',
    title: 'E-Wallet',
    text: 'GoPay, OVO, DANA, atau ShopeePay',
    icon: WalletIcon,
  },
] as const

export function PaymentMethods() {
  const { control } = useFormContext<BuyerValues>()
  return (
    <section aria-labelledby="metode-judul">
      <h2
        id="metode-judul"
        className="text-2xl font-medium tracking-tight md:text-[32px]"
      >
        Pilih cara bayar
      </h2>
      <Controller
        control={control}
        name="paymentMethod"
        render={({ field }) => (
          <RadioGroup
            aria-labelledby="metode-judul"
            value={field.value}
            onValueChange={field.onChange}
            className="mt-4 gap-2"
          >
            {methods.map(({ value, title, text, icon: Icon }) => (
              <FieldLabel key={value} htmlFor={value}>
                <Field orientation="horizontal" className="gap-4">
                  <RadioGroupItem
                    id={value}
                    value={value}
                    aria-labelledby={`${value}-judul`}
                    aria-describedby={`${value}-catatan`}
                    className="self-center"
                  />
                  <FieldContent className="gap-0">
                    <span
                      id={`${value}-judul`}
                      className="text-lg leading-6 font-semibold"
                    >
                      {title}
                    </span>
                    <FieldDescription id={`${value}-catatan`}>
                      {text}
                    </FieldDescription>
                  </FieldContent>
                  <Icon
                    aria-hidden="true"
                    className="size-5 shrink-0 self-center text-muted-foreground"
                  />
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
        )}
      />
    </section>
  )
}
