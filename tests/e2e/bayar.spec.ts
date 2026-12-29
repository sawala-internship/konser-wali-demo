import {
  type APIRequestContext,
  expect,
  type Page,
  test,
} from '@playwright/test'

import {
  createOrderResponseSchema,
  payOrderErrorSchema,
  payOrderResponseSchema,
} from '@/features/orders/api-contract'
import { ORDER_STORAGE_KEY } from '@/features/orders/order-store'

import { query } from './fixtures/db'

async function createOrder(request: APIRequestContext) {
  const response = await request.post('/api/orders', {
    data: { concert: 'jakarta', tickets: { festival: 1 } },
  })
  return createOrderResponseSchema.parse(await response.json())
}

const row = (id: string) =>
  query(`SELECT status, hold_until FROM orders WHERE id = '${id}'`)[0]

/** Menggeser batas di database, supaya tes tidak menunggu sungguhan. */
const setDeadline = (id: string, at: number) =>
  query(`UPDATE orders SET hold_until = ${at} WHERE id = '${id}'`)

test.describe('POST /api/orders/{id}/pay', () => {
  test('mencatat lunas walau dikirim serentak dan diulang lewat batas', async ({
    request,
  }) => {
    const { id, expiresAt } = await createOrder(request)
    expect(row(id)).toEqual({ status: 'waiting', hold_until: expiresAt })

    const responses = await Promise.all(
      Array.from({ length: 5 }, () => request.post(`/api/orders/${id}/pay`)),
    )
    for (const response of responses) {
      expect(payOrderResponseSchema.parse(await response.json()).id).toBe(id)
    }

    setDeadline(id, Date.now() - 1)
    expect((await request.post(`/api/orders/${id}/pay`)).status()).toBe(200)
    await createOrder(request) // memicu pembersihan
    expect(row(id)?.status).toBe('paid')
  })

  test('menolak yang lewat batas, apa pun kiriman pembeli', async ({
    request,
  }) => {
    const { id } = await createOrder(request)
    setDeadline(id, Date.now())

    const response = await request.post(`/api/orders/${id}/pay`, {
      data: { expiresAt: Date.now() + 900_000, holdMinutes: 15 },
    })
    expect(response.status()).toBe(409)
    expect(payOrderErrorSchema.parse(await response.json()).code).toBe(
      'ORDER_EXPIRED',
    )
    expect(row(id)?.status).toBe('expired')
  })

  test('menjawab 404 untuk kode yang tidak ada', async ({ request }) => {
    const response = await request.post('/api/orders/WALI-000000-XXXXXX/pay')
    expect(response.status()).toBe(404)
  })
})

/** Memesan lewat halaman, lalu mengembalikan jawaban server. */
async function checkout(page: Page) {
  await page.goto('/konser/jakarta', { waitUntil: 'networkidle' })
  return orderHere(page)
}

/** Memesan dari halaman detail yang sedang terbuka, tanpa memuat ulang. */
async function orderHere(page: Page) {
  await page
    .getByRole('button', { name: 'Tambah tiket Festival (Berdiri)' })
    .click()
  const answer = page.waitForResponse((r) => r.url().endsWith('/api/orders'))
  await page.getByRole('button', { name: 'Lanjut Bayar' }).click()
  const order = createOrderResponseSchema.parse(await (await answer).json())
  await page.waitForURL('**/pembayaran')
  return order
}

const countdown = (page: Page, time: string) =>
  page
    .getByText(`Tiketmu kami tahan ${time} lagi.`)
    .filter({ visible: true })
    .first()

test.describe('batas waktu di halaman pembayaran', () => {
  test('memakai batas dari server dan tidak mengulang saat dimuat ulang', async ({
    page,
  }) => {
    const { id, expiresAt } = await checkout(page)
    const stored = await page.evaluate(
      (key) => JSON.parse(window.sessionStorage.getItem(key)!) as unknown,
      ORDER_STORAGE_KEY,
    )
    expect(stored).toMatchObject({ holdUntil: expiresAt })
    expect(row(id)?.hold_until).toBe(expiresAt)

    await page.clock.setFixedTime(expiresAt - 600_000)
    await page.reload()
    await expect(countdown(page, '10:00')).toBeVisible()
    await page.reload()
    await expect(countdown(page, '10:00')).toBeVisible()

    await page.clock.setFixedTime(expiresAt)
    await page.reload()
    await expect(page.getByText('Waktunya habis.').first()).toBeVisible()
  })

  test('menampilkan waktu habis kalau server yang menolak', async ({
    page,
  }) => {
    const { id } = await checkout(page)
    await page.getByLabel('Nama lengkap').fill('Rangga Pratama')
    await page.getByLabel('Email').fill('rangga@example.com')
    await page
      .getByLabel('Nomor WhatsApp', { exact: true })
      .fill('081234567890')
    await page.getByLabel('Tanggal lahir').fill('1995-01-01')
    await page.getByLabel(/Saya setuju/).check()

    setDeadline(id, Date.now())
    await page.getByRole('button', { name: 'Bayar Sekarang' }).click()

    await expect(
      page.getByRole('heading', { name: 'Waktunya habis.' }),
    ).toBeVisible()
    expect(row(id)?.status).toBe('expired')
  })
})

test('jawaban bayar yang terlambat untuk A tidak mengubah pesanan B', async ({
  page,
}) => {
  const orderA = await checkout(page)
  await page.getByLabel('Nama lengkap').fill('Rangga Pratama')
  await page.getByLabel('Email').fill('rangga@example.com')
  await page.getByLabel('Nomor WhatsApp', { exact: true }).fill('081234567890')
  await page.getByLabel('Tanggal lahir').fill('1995-01-01')
  await page.getByLabel(/Saya setuju/).check()

  // Jawaban server untuk A ditahan sampai pesanan B sudah dibuat.
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route(`**/api/orders/${orderA.id}/pay`, async (route) => {
    const response = await route.fetch()
    await held
    await route.fulfill({ response })
  })
  const sent = page.waitForRequest((r) => r.url().endsWith('/pay'))
  await page.getByRole('button', { name: 'Bayar Sekarang' }).click()
  await sent

  // Kembali lewat link aplikasi, bukan memuat ulang, supaya permintaan A hidup.
  await page.getByRole('link', { name: 'Kembali ke pemilihan tiket' }).click()
  const orderB = await orderHere(page)

  const answered = page.waitForResponse((r) => r.url().endsWith('/pay'))
  release()
  await (await answered).finished()

  await expect(
    page.getByRole('button', { name: 'Bayar Sekarang' }),
  ).toBeEnabled()
  await expect(page).toHaveURL('/pembayaran')
  const stored = await page.evaluate(
    (key) => JSON.parse(window.sessionStorage.getItem(key)!) as unknown,
    ORDER_STORAGE_KEY,
  )
  expect(stored).toMatchObject({ id: orderB.id, status: 'waiting' })
  expect(row(orderA.id)?.status).toBe('paid')
  expect(row(orderB.id)?.status).toBe('waiting')
})
