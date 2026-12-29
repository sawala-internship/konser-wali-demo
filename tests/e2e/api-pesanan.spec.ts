import { expect, test } from '@playwright/test'

import {
  createOrderErrorSchema,
  createOrderResponseSchema,
} from '@/features/orders/api-contract'

/** Stok contoh Tribun VIP Jakarta di `migrations/0001_pesanan.sql`. */
const VIP_STOCK = 20

test.describe('POST /api/orders', () => {
  test('menerima pesanan sesuai kontrak dan menghitung totalnya', async ({
    request,
  }) => {
    const response = await request.post('/api/orders', {
      data: { concert: 'jakarta', tickets: { festival: 2 } },
    })
    expect(response.status()).toBe(201)
    const order = createOrderResponseSchema.parse(await response.json())
    expect(order).toMatchObject({ total: 365_000, holdMinutes: 15 })
  })

  for (const [name, data] of [
    ['lebih dari 4 tiket', { concert: 'jakarta', tickets: { festival: 5 } }],
    ['tanpa tiket', { concert: 'jakarta', tickets: {} }],
    ['kota yang tidak ada', { concert: 'medan', tickets: { festival: 1 } }],
    ['kategori yang tidak ada', { concert: 'jakarta', tickets: { vvip: 1 } }],
    ['isi yang bukan JSON', '{rusak'],
  ] as const) {
    test(`menolak ${name}`, async ({ request }) => {
      const response = await request.post('/api/orders', {
        data,
        headers: { 'content-type': 'application/json' },
      })
      expect(response.status()).toBe(400)
      expect(await response.json()).toEqual({ code: 'INVALID_REQUEST' })
    })
  }

  test('menjawab SOLD_OUT untuk kategori yang habis', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { concert: 'surabaya', tickets: { festival: 1 } },
    })
    expect(response.status()).toBe(409)
    expect(createOrderErrorSchema.parse(await response.json()).code).toBe(
      'SOLD_OUT',
    )
  })

  test('dua puluh pembeli serentak tidak bisa melebihi stok', async ({
    request,
  }) => {
    const data = { concert: 'jakarta', tickets: { 'tribun-vip': 2 } }
    const responses = await Promise.all(
      Array.from({ length: 20 }, () => request.post('/api/orders', { data })),
    )
    const accepted = responses.filter((item) => item.status() === 201).length
    const refused = responses.filter((item) => item.status() === 409).length
    expect(accepted + refused).toBe(20)
    expect(accepted * 2).toBe(VIP_STOCK)
    expect((await request.post('/api/orders', { data })).status()).toBe(409)
  })

  test('pesanan campuran yang gagal tidak mengurangi stok kategori lain', async ({
    request,
  }) => {
    const order = async (tickets: Record<string, number>) =>
      (
        await request.post('/api/orders', {
          data: { concert: 'bandung', tickets },
        })
      ).status()

    // Festival Bandung stoknya 20 dan Tribun VIP-nya 0. Kalau pesanan campuran
    // ikut mengurangi Festival, enam percobaan ini sudah menghabiskannya.
    for (let i = 0; i < 6; i++) {
      expect(await order({ festival: 3, 'tribun-vip': 1 })).toBe(409)
    }
    // 16, bukan 20: tes "Lanjut Bayar" di browser juga membeli Festival Bandung.
    for (let i = 0; i < 4; i++) {
      expect(await order({ festival: 4 })).toBe(201)
    }
  })
})
