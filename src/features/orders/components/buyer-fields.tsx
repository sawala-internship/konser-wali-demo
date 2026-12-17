'use client'

import type { LucideIcon } from 'lucide-react'
import { MailIcon, MessageSquareTextIcon } from 'lucide-react'
import { Controller, useFormContext, useWatch } from 'react-hook-form'

import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

import { needsParentConsent, type BuyerValues } from '../buyer.schema'

interface TextFieldProps extends React.ComponentProps<typeof Input> {
  name: 'name' | 'email' | 'whatsapp' | 'birthDate' | 'parentContact'
  label: string
  hint: string
  icon?: LucideIcon
}

function TextField({
  name,
  label,
  hint,
  icon: Icon,
  ...props
}: TextFieldProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<BuyerValues>()
  const error = errors[name]
  const noteId = `${name}-catatan`
  return (
    <Field data-invalid={Boolean(error)} className="content-start">
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <div className="relative">
        {Icon ? (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-muted-foreground"
          />
        ) : null}
        <Input
          id={name}
          aria-invalid={Boolean(error)}
          aria-describedby={noteId}
          className={cn(Icon && 'pl-11')}
          {...props}
          {...register(name)}
        />
      </div>
      {error ? (
        <FieldError id={noteId}>{error.message}</FieldError>
      ) : (
        <FieldDescription id={noteId}>{hint}</FieldDescription>
      )}
    </Field>
  )
}

export function BuyerFields() {
  const { control } = useFormContext<BuyerValues>()
  const birthDate = useWatch({ control, name: 'birthDate' })

  return (
    <>
      <section aria-labelledby="pembeli-judul">
        <h1
          id="pembeli-judul"
          className="text-2xl font-medium tracking-tight md:text-[32px]"
        >
          Data pembeli
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Nggak perlu bikin akun. Isi data yang benar untuk pengiriman e-ticket.
        </p>
        <Card className="mt-4">
          <CardContent className="grid gap-x-4 gap-y-5 md:grid-cols-2 md:items-start">
            <TextField
              name="name"
              label="Nama lengkap"
              hint="Minimal 3 karakter, sesuai KTP/kartu pelajar."
              placeholder="Contoh: Rangga Pratama"
              autoComplete="name"
            />
            <TextField
              name="email"
              label="Email"
              hint="E-ticket PDF ber-QR akan dikirim ke email ini."
              placeholder="kamu@email.com"
              type="email"
              autoComplete="email"
              icon={MailIcon}
            />
            <TextField
              name="whatsapp"
              label="Nomor WhatsApp"
              hint="Diawali 08 atau +62 untuk update penting konser."
              placeholder="081234567890"
              type="tel"
              autoComplete="tel"
              icon={MessageSquareTextIcon}
            />
            <TextField
              name="birthDate"
              label="Tanggal lahir"
              hint="Digunakan untuk verifikasi batas usia penonton."
              type="date"
              autoComplete="bday"
            />
          </CardContent>
        </Card>
      </section>

      {needsParentConsent(birthDate) ? (
        <Card aria-labelledby="ortu-judul" role="group">
          <CardContent className="grid gap-5">
            <div>
              <h2 id="ortu-judul" className="text-lg leading-6 font-semibold">
                Persetujuan orang tua
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Kamu di bawah 18 tahun, jadi perlu izin dulu.
              </p>
            </div>
            <TextField
              name="parentContact"
              label="Nomor WhatsApp orang tua"
              hint="Diawali 08 atau +62."
              placeholder="081234567890"
              type="tel"
              icon={MessageSquareTextIcon}
            />
            <CheckField
              name="parentConsent"
              label="Orang tuaku tahu dan mengizinkan pembelian ini."
            />
          </CardContent>
        </Card>
      ) : null}
    </>
  )
}

export function CheckField({
  name,
  label,
}: {
  name: 'parentConsent' | 'terms'
  label: string
}) {
  const { control } = useFormContext<BuyerValues>()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field orientation="horizontal" data-invalid={fieldState.invalid}>
          <Checkbox
            id={name}
            ref={field.ref}
            checked={field.value}
            onCheckedChange={(checked) => field.onChange(checked === true)}
            onBlur={field.onBlur}
            aria-invalid={fieldState.invalid}
            aria-describedby={fieldState.invalid ? `${name}-error` : undefined}
          />
          <FieldContent>
            <FieldLabel
              htmlFor={name}
              className="font-normal text-muted-foreground"
            >
              {label}
            </FieldLabel>
            {fieldState.error ? (
              <FieldError id={`${name}-error`}>
                {fieldState.error.message}
              </FieldError>
            ) : null}
          </FieldContent>
        </Field>
      )}
    />
  )
}
