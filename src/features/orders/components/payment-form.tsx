'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlertIcon, ClockIcon, LockIcon } from 'lucide-react'
import { FormProvider, useForm } from 'react-hook-form'

import { StatusCard } from '@/components/shared/status-card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import type { Concert } from '@/features/concerts'
import { formatRupiah } from '@/lib/format'

import { buyerSchema, type BuyerValues } from '../buyer.schema'
import { payOrder, type Order } from '../order-store'
import { getOrderSummary } from '../rules'
import { BuyerFields, CheckField } from './buyer-fields'
import { OrderSummary } from './order-summary'
import { PaymentMethods } from './payment-methods'

interface PaymentFormProps {
  order: Order
  concert: Concert
  /** Percobaan pertama dibuat gagal, untuk memperlihatkan kondisi gagal. */
  simulateFailure: boolean
}

export function PaymentForm({
  order,
  concert,
  simulateFailure,
}: PaymentFormProps) {
  const router = useRouter()
  const attempts = useRef(0)
  const statusRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'idle' | 'waiting' | 'failed'>('idle')
  const form = useForm<BuyerValues>({
    resolver: zodResolver(buyerSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      email: '',
      whatsapp: '',
      birthDate: '',
      parentConsent: false,
      parentContact: '',
      paymentMethod: 'qris',
      terms: false,
    },
  })
  const { total } = getOrderSummary(concert, order.selection)
  const isWaiting = status === 'waiting'

  async function pay(values: BuyerValues) {
    attempts.current += 1
    setStatus('waiting')
    statusRef.current?.scrollIntoView({ block: 'center' })
    try {
      await payOrder(values.name, {
        fail: simulateFailure && attempts.current === 1,
      })
      router.push('/berhasil')
    } catch {
      setStatus('failed')
    }
  }

  function changeMethod() {
    setStatus('idle')
    form.setFocus('paymentMethod')
    document.getElementById(form.getValues('paymentMethod'))?.focus()
  }

  const payButton = (
    <Button type="submit" disabled={isWaiting} className="lg:w-full">
      <LockIcon /> {isWaiting ? 'Menunggu...' : 'Bayar Sekarang'}
    </Button>
  )

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={(event) => void form.handleSubmit(pay)(event)}>
        <main
          id="konten"
          className="mx-auto grid max-w-[1200px] gap-8 px-4 py-6 md:px-8 lg:grid-cols-[1fr_28.5rem] lg:items-start"
        >
          <div className="grid min-w-0 gap-8">
            <div ref={statusRef} className="empty:hidden">
              {isWaiting ? (
                <StatusCard
                  icon={ClockIcon}
                  title="Lagi nunggu pembayaranmu."
                  description="Halaman ini update sendiri, kok."
                />
              ) : null}
              {status === 'failed' ? (
                <StatusCard
                  icon={CircleAlertIcon}
                  tone="error"
                  title="Pembayarannya belum berhasil."
                  description="Coba lagi atau ganti metode, yuk."
                >
                  <Button type="submit">Coba Lagi</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={changeMethod}
                  >
                    Ganti Metode
                  </Button>
                </StatusCard>
              ) : null}
            </div>
            <BuyerFields />
            <PaymentMethods />
          </div>
          <OrderSummary concert={concert} selection={order.selection}>
            <Separator />
            <CheckField
              name="terms"
              label="Saya setuju dengan Syarat & Ketentuan, kebijakan refund, serta Kebijakan Privasi acara ini."
            />
            <div className="hidden lg:block">{payButton}</div>
          </OrderSummary>
        </main>
        <section
          aria-label="Total dan tombol bayar"
          className="sticky bottom-0 z-10 border-t bg-background lg:hidden"
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8">
            <div>
              <p className="text-sm text-muted-foreground">Total tagihan</p>
              <p className="font-mono text-lg">{formatRupiah(total)}</p>
            </div>
            {payButton}
          </div>
        </section>
      </form>
    </FormProvider>
  )
}
