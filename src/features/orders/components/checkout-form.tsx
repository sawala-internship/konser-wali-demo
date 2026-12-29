'use client'

import { useEffect, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  CircleAlert,
  Clock,
  Lock,
  Mail,
  MessageSquare,
  type LucideIcon,
} from 'lucide-react'
import {
  Controller,
  useForm,
  useWatch,
  type Control,
  type FieldPath,
} from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { cn } from '@/lib/utils'

import {
  buyerSchema,
  needsParentConsent,
  type BuyerValues,
} from '../buyer.schema'
import { paymentCopy } from '../data/payment-copy'
import { PaymentError, payOrder } from '../order-store'
import type { getOrderSummary } from '../rules'
import { useIsDesktop } from '../use-is-desktop'
import { OrderSummaryCard } from './order-summary-card'
import { ParentConsentCard } from './parent-consent-card'
import { PayBar } from './pay-bar'
import {
  PAYMENT_METHOD_SECTION_ID,
  PaymentMethodField,
  paymentMethodItemId,
} from './payment-method-field'
import { PaymentStatusCard } from './payment-status-card'

const defaultValues: BuyerValues = {
  name: '',
  email: '',
  whatsapp: '',
  birthDate: '',
  parentConsent: false,
  parentContact: '',
  paymentMethod: 'qris',
  terms: false,
}

type TextFieldName = Extract<
  FieldPath<BuyerValues>,
  'name' | 'email' | 'whatsapp' | 'birthDate'
>

interface TextFieldProps {
  control: Control<BuyerValues>
  name: TextFieldName
  label: string
  hint: string
  placeholder?: string
  type: 'text' | 'email' | 'tel' | 'date'
  autoComplete: string
  icon?: LucideIcon
}

function TextField({
  control,
  name,
  label,
  hint,
  placeholder,
  type,
  autoComplete,
  icon: Icon,
}: TextFieldProps) {
  const id = `pembeli-${name}`
  const hintId = `${id}-petunjuk`
  const errorId = `${id}-error`

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const inputProps = {
          ...field,
          id,
          type,
          autoComplete,
          placeholder,
          inputMode:
            type === 'email'
              ? ('email' as const)
              : type === 'tel'
                ? ('tel' as const)
                : undefined,
          'aria-invalid': fieldState.invalid || undefined,
          'aria-describedby': fieldState.invalid
            ? `${hintId} ${errorId}`
            : hintId,
        }
        return (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            {Icon ? (
              <InputGroup>
                <InputGroupInput {...inputProps} className="h-full" />
                <InputGroupAddon>
                  <Icon aria-hidden />
                </InputGroupAddon>
              </InputGroup>
            ) : (
              <Input {...inputProps} />
            )}
            <FieldDescription id={hintId}>{hint}</FieldDescription>
            <FieldError id={errorId} errors={[fieldState.error]} />
          </Field>
        )
      }}
    />
  )
}

function TermsField({ control }: { control: Control<BuyerValues> }) {
  return (
    <Controller
      control={control}
      name="terms"
      render={({ field, fieldState }) => (
        <FieldGroup className="gap-2">
          <Field
            orientation="horizontal"
            data-invalid={fieldState.invalid || undefined}
          >
            <Checkbox
              id="pembeli-terms"
              ref={field.ref}
              name={field.name}
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid || undefined}
              aria-describedby={
                fieldState.invalid ? 'pembeli-terms-error' : undefined
              }
            />
            <FieldLabel htmlFor="pembeli-terms" className="font-normal">
              {paymentCopy.terms}
            </FieldLabel>
          </Field>
          <FieldError id="pembeli-terms-error" errors={[fieldState.error]} />
        </FieldGroup>
      )}
    />
  )
}

type Phase = 'idle' | 'waiting' | 'failed'

interface CheckoutFormProps {
  concertLine: string
  summary: ReturnType<typeof getOrderSummary>
  simulateFailure: boolean
  onExpired: () => void
}

/** Form Data pembeli, cara bayar, ringkasan, dan tombol bayar. */
export function CheckoutForm({
  concertLine,
  summary,
  simulateFailure,
  onExpired,
}: CheckoutFormProps) {
  const isDesktop = useIsDesktop()
  const [phase, setPhase] = useState<Phase>('idle')
  const form = useForm<BuyerValues>({
    resolver: zodResolver(buyerSchema),
    mode: 'onTouched',
    defaultValues,
  })
  const { control, handleSubmit, setValue, clearErrors, getValues } = form

  const birthDate = useWatch({ control, name: 'birthDate' })
  const showParentConsent = needsParentConsent(birthDate)

  useEffect(() => {
    if (showParentConsent) return
    setValue('parentConsent', false)
    setValue('parentContact', '')
    clearErrors(['parentConsent', 'parentContact'])
  }, [showParentConsent, setValue, clearErrors])

  const busy = phase === 'waiting'
  const statusRef = useRef<HTMLDivElement>(null)

  // Kartu menunggu dan gagal ada di atas form, sedangkan tombol bayar di HP
  // ada di bawah. Gulir ke kartunya supaya terlihat. Fokus tidak dipindah.
  useEffect(() => {
    if (phase !== 'idle') statusRef.current?.scrollIntoView({ block: 'start' })
  }, [phase])

  // Klik berkali-kali aman: tombol langsung nonaktif, dan `payOrder` memakai
  // proses yang sama untuk pesanan yang sama, jadi tagihannya tidak ganda.
  async function pay(values: BuyerValues) {
    setPhase('waiting')
    try {
      // Berhasil: status pesanan jadi lunas dan halaman pindah ke /berhasil.
      await payOrder(values.name, { fail: simulateFailure })
    } catch (error) {
      const reason = error instanceof PaymentError ? error.message : null
      if (reason === 'superseded') {
        // Jawaban untuk pesanan sebelumnya: form ini kembali siap dipakai.
        setPhase('idle')
      } else if (reason === 'expired') {
        onExpired()
      } else {
        setPhase('failed')
      }
    }
  }

  const submit = handleSubmit(pay)

  function changeMethod() {
    const section = document.getElementById(PAYMENT_METHOD_SECTION_ID)
    const selected = document.getElementById(
      paymentMethodItemId(getValues('paymentMethod')),
    )
    section?.scrollIntoView({ block: 'start' })
    selected?.focus({ preventScroll: true })
  }

  const payButton = (
    <Button type="submit" disabled={busy} className={cn(isDesktop && 'w-full')}>
      <Lock data-icon="inline-start" aria-hidden />
      {paymentCopy.payButton}
    </Button>
  )

  const { buyer, status } = paymentCopy

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void submit(event)
      }}
    >
      <div ref={statusRef} className="scroll-mt-32">
        <div role="status">
          {phase === 'waiting' ? (
            <PaymentStatusCard
              icon={Clock}
              tone="muted"
              title={status.waiting.title}
              description={status.waiting.description}
              className="mb-6"
            />
          ) : null}
        </div>
        <div role="alert">
          {phase === 'failed' ? (
            <PaymentStatusCard
              icon={CircleAlert}
              tone="destructive"
              title={status.failed.title}
              description={status.failed.description}
              focusOnMount
              className="mb-6"
            >
              <Button type="button" onClick={() => void submit()}>
                {status.failed.retry}
              </Button>
              <Button type="button" variant="outline" onClick={changeMethod}>
                {status.failed.changeMethod}
              </Button>
            </PaymentStatusCard>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-8 lg:col-span-7">
          <section
            aria-labelledby="data-pembeli-judul"
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1">
              <h2
                id="data-pembeli-judul"
                className="text-2xl font-medium tracking-tight md:text-[32px] md:leading-[1.2]"
              >
                {buyer.title}
              </h2>
              <p className="text-sm text-muted-foreground">
                {buyer.description}
              </p>
            </div>
            <Card>
              <CardContent>
                <FieldGroup className="gap-4 md:grid md:grid-cols-2">
                  <TextField
                    control={control}
                    name="name"
                    type="text"
                    autoComplete="name"
                    label={buyer.name.label}
                    placeholder={buyer.name.placeholder}
                    hint={buyer.name.hint}
                  />
                  <TextField
                    control={control}
                    name="email"
                    type="email"
                    autoComplete="email"
                    icon={Mail}
                    label={buyer.email.label}
                    placeholder={buyer.email.placeholder}
                    hint={buyer.email.hint}
                  />
                  <TextField
                    control={control}
                    name="whatsapp"
                    type="tel"
                    autoComplete="tel"
                    icon={MessageSquare}
                    label={buyer.whatsapp.label}
                    placeholder={buyer.whatsapp.placeholder}
                    hint={buyer.whatsapp.hint}
                  />
                  <TextField
                    control={control}
                    name="birthDate"
                    type="date"
                    autoComplete="bday"
                    label={buyer.birthDate.label}
                    hint={buyer.birthDate.hint}
                  />
                </FieldGroup>
              </CardContent>
            </Card>
            {showParentConsent ? <ParentConsentCard control={control} /> : null}
          </section>

          <PaymentMethodField control={control} />
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:col-span-5">
          <OrderSummaryCard
            concertLine={concertLine}
            summary={summary}
            footer={
              isDesktop ? (
                <>
                  <TermsField control={control} />
                  {payButton}
                </>
              ) : undefined
            }
          />
          {isDesktop ? null : (
            <Card className="py-4">
              <CardContent className="px-4">
                <TermsField control={control} />
              </CardContent>
            </Card>
          )}
        </aside>
      </div>

      {isDesktop ? null : (
        <PayBar total={summary.total} className="-mx-4 mt-8 md:-mx-8">
          {payButton}
        </PayBar>
      )}
    </form>
  )
}
