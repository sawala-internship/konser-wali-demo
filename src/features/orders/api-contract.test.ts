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

describe('API contract: create order', () => {
  it('the examples in docs/API.md match the contract', () => {
    const [request, response, error] = examples
    expect(createOrderRequestSchema.parse(request)).toEqual(request)
    expect(createOrderResponseSchema.parse(response)).toEqual(response)
    expect(createOrderErrorSchema.parse(error)).toEqual(error)
  })

  it('the mock answers according to the contract', () => {
    const [request, response] = examples
    // 15 minutes before `expiresAt` in the example.
    const answer = mockCreateOrder(concerts, request, 1_798_517_725_180)
    expect(createOrderResponseSchema.parse(answer)).toEqual(response)
  })

  it('payment examples match the contract', () => {
    const [paid, expired] = examples.slice(3)
    expect(payOrderResponseSchema.parse(paid)).toEqual(paid)
    expect(payOrderErrorSchema.parse(expired)).toEqual(expired)
  })

  it('answers SOLD_OUT when tickets are sold out', () => {
    const request = { concert: 'jakarta', tickets: { 'tribun-reguler': 1 } }
    expect(mockCreateOrder(concerts, request)).toEqual({ code: 'SOLD_OUT' })
  })

  it.each([
    ['more than 4 tickets', { concert: 'jakarta', tickets: { festival: 5 } }],
    ['no tickets', { concert: 'jakarta', tickets: {} }],
    ['an unknown city', { concert: 'medan', tickets: { festival: 1 } }],
    ['an unknown category', { concert: 'jakarta', tickets: { vvip: 1 } }],
  ])('rejects %s', (_, request) => {
    expect(mockCreateOrder(concerts, request)).toEqual({
      code: 'INVALID_REQUEST',
    })
  })

  it('fails when the backend changes the data shape', () => {
    const changed = { id: 'WALI-8921', total: '365.000', holdMinutes: 15 }
    expect(createOrderResponseSchema.safeParse(changed).success).toBe(false)
  })
})
