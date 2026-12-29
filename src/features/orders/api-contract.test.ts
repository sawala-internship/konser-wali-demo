import { readFileSync } from 'node:fs'

import { concerts } from '@/features/concerts'
import { describe, expect, it } from 'vitest'

import {
  createOrderErrorSchema,
  createOrderRequestSchema,
  createOrderResponseSchema,
  mockCreateOrder,
  payOrderErrorSchema,
  payOrderResponseSchema,
} from './api-contract'

const examples = [
  ...readFileSync('docs/API.md', 'utf8').matchAll(/```json\n([\s\S]*?)```/g),
].map((match) => JSON.parse(match[1]!) as unknown)

describe('kontrak API: buat pesanan', () => {
  it('contoh di docs/API.md sesuai dengan kontrak', () => {
    const [request, response, error] = examples
    expect(createOrderRequestSchema.parse(request)).toEqual(request)
    expect(createOrderResponseSchema.parse(response)).toEqual(response)
    expect(createOrderErrorSchema.parse(error)).toEqual(error)
  })

  it('data contoh menjawab sesuai dengan kontrak', () => {
    const [request, response] = examples
    // 15 menit sebelum `expiresAt` di contoh.
    const answer = mockCreateOrder(concerts, request, 1_798_517_725_180)
    expect(createOrderResponseSchema.parse(answer)).toEqual(response)
  })

  it('contoh catat pembayaran sesuai dengan kontrak', () => {
    const [paid, expired] = examples.slice(3)
    expect(payOrderResponseSchema.parse(paid)).toEqual(paid)
    expect(payOrderErrorSchema.parse(expired)).toEqual(expired)
  })

  it('menjawab SOLD_OUT kalau tiketnya habis', () => {
    const request = { concert: 'jakarta', tickets: { 'tribun-reguler': 1 } }
    expect(mockCreateOrder(concerts, request)).toEqual({ code: 'SOLD_OUT' })
  })

  it.each([
    ['lebih dari 4 tiket', { concert: 'jakarta', tickets: { festival: 5 } }],
    ['tanpa tiket', { concert: 'jakarta', tickets: {} }],
    ['kota yang tidak ada', { concert: 'medan', tickets: { festival: 1 } }],
    ['kategori yang tidak ada', { concert: 'jakarta', tickets: { vvip: 1 } }],
  ])('menolak %s', (_, request) => {
    expect(mockCreateOrder(concerts, request)).toEqual({
      code: 'INVALID_REQUEST',
    })
  })

  it('gagal kalau backend mengubah bentuk datanya', () => {
    const changed = { id: 'WALI-8921', total: '365.000', holdMinutes: 15 }
    expect(createOrderResponseSchema.safeParse(changed).success).toBe(false)
  })
})
