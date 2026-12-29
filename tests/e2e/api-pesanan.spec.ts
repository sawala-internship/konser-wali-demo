import { execFileSync } from 'node:child_process'

import { expect, test } from '@playwright/test'

import {
  createOrderErrorSchema,
  createOrderResponseSchema,
} from '@/features/orders/api-contract'

/** Stok contoh Tribun VIP Jakarta di `migrations/0001_pesanan.sql`. */
const VIP_STOCK = 20

/** Server dengan opsi tahan 1 menit, lihat `playwright.config.ts`. */
const SHORT_HOLD_URL = 'http://127.0.0.1:3101/api/orders'

/** Menjalankan SQL di database sementara milik run ini, bukan data `pnpm dev`. */
function query(sql: string, suffix = ''): Record<string, number>[] {
  const state = process.env.E2E_D1_STATE
  if (!state) throw new Error('E2E_D1_STATE belum diisi playwright.config.ts.')
  const output = execFileSync(
    'pnpm',
    [
      ...[
        'exec',
        'wrangler',
        'd1',
        'execute',
        'konser-wali-demo-db',
        '--local',
      ],
      ...['--persist-to', state + suffix, '--json', '--command', sql],
    ],
    { encoding: 'utf8' },
  )
  return JSON.parse(output)[0].results
}

const holdMs = (id: string) =>
  `SELECT hold_until - created_at AS ms FROM orders WHERE id = '${id}'`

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

    // Waktu tahan digeser di database, supaya tes tidak menunggu sungguhan.
    const first = responses.find((item) => item.status() === 201)
    const { id } = createOrderResponseSchema.parse(await first?.json())
    expect(query(holdMs(id))).toEqual([{ ms: 900_000 }])

    // Belum lewat waktu: stoknya masih ditahan.
    query(`UPDATE orders SET hold_until = ${Date.now() + 30_000}
           WHERE id = '${id}'`)
    expect((await request.post('/api/orders', { data })).status()).toBe(409)

    // Sudah lewat waktu: dua tiketnya kembali tepat satu kali.
    query(`UPDATE orders SET hold_until = ${Date.now()} WHERE id = '${id}'`)
    const retries = await Promise.all(
      Array.from({ length: 5 }, () => request.post('/api/orders', { data })),
    )
    expect(retries.map((item) => item.status()).sort()).toEqual([
      201, 409, 409, 409, 409,
    ])
    expect((await request.post('/api/orders', { data })).status()).toBe(409)
  })

  const oneTicket = { concert: 'jakarta', tickets: { festival: 1 } }

  test('opsi uji di laptop menahan tiket 1 menit', async ({ request }) => {
    const response = await request.post(SHORT_HOLD_URL, { data: oneTicket })
    const order = createOrderResponseSchema.parse(await response.json())
    expect(order.holdMinutes).toBe(1)
    expect(query(holdMs(order.id), '-1m')).toEqual([{ ms: 60_000 }])
  })

  test('opsi uji tidak berlaku lewat alamat selain laptop', async ({
    request,
  }) => {
    const response = await request.post(SHORT_HOLD_URL, {
      data: oneTicket,
      headers: { host: 'konser-wali-demo.example' },
    })
    const order = createOrderResponseSchema.parse(await response.json())
    expect(order.holdMinutes).toBe(15)
  })

  test('pembeli tidak bisa memilih lama tahan', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { ...oneTicket, holdMinutes: 1 },
    })
    expect(response.status()).toBe(400)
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
