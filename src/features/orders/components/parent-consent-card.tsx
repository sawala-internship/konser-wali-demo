'use client'

import { Controller, type Control } from 'react-hook-form'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'

import type { BuyerValues } from '../buyer.schema'
import { paymentCopy } from '../data/payment-copy'

/**
 * Kartu "Persetujuan orang tua" (PRD "Kondisi selain form"): tanpa ikon,
 * muncul di bawah Data pembeli untuk pembeli di bawah 18 tahun.
 */
export function ParentConsentCard({
  control,
}: {
  control: Control<BuyerValues>
}) {
  const { parent } = paymentCopy

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          <h3>{parent.title}</h3>
        </CardTitle>
        <CardDescription className="text-base">
          {parent.description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Controller
            control={control}
            name="parentConsent"
            render={({ field, fieldState }) => (
              <FieldGroup className="gap-2">
                <Field
                  orientation="horizontal"
                  data-invalid={fieldState.invalid || undefined}
                >
                  <Checkbox
                    id="orang-tua-izin"
                    ref={field.ref}
                    name={field.name}
                    checked={field.value}
                    onCheckedChange={(checked) =>
                      field.onChange(checked === true)
                    }
                    onBlur={field.onBlur}
                    aria-invalid={fieldState.invalid || undefined}
                    aria-describedby={
                      fieldState.invalid ? 'orang-tua-izin-error' : undefined
                    }
                  />
                  <FieldLabel htmlFor="orang-tua-izin" className="font-normal">
                    {parent.consent}
                  </FieldLabel>
                </Field>
                <FieldError
                  id="orang-tua-izin-error"
                  errors={[fieldState.error]}
                />
              </FieldGroup>
            )}
          />
          <Controller
            control={control}
            name="parentContact"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="orang-tua-kontak">
                  {parent.contact.label}
                </FieldLabel>
                <Input
                  {...field}
                  id="orang-tua-kontak"
                  type="tel"
                  inputMode="tel"
                  autoComplete="off"
                  placeholder={parent.contact.placeholder}
                  aria-invalid={fieldState.invalid || undefined}
                  aria-describedby={
                    fieldState.invalid ? 'orang-tua-kontak-error' : undefined
                  }
                />
                <FieldError
                  id="orang-tua-kontak-error"
                  errors={[fieldState.error]}
                />
              </Field>
            )}
          />
        </FieldGroup>
      </CardContent>
    </Card>
  )
}
