import type { Page } from '@playwright/test'

// Modul data diimpor langsung, bukan lewat index fitur, supaya Playwright
// tidak ikut memuat komponen React saat menjalankan tes di Node.
import { concerts } from '@/features/concerts/data/concerts'
import { createOrderResponseSchema } from '@/features/orders/api-contract'
import { ORDER_STORAGE_KEY, type Order } from '@/features/orders/order-store'
import { HOLD_MINUTES, type Selection } from '@/features/orders/rules'

/**
 * Pesanan dummy untuk tes. Semua nilai diambil dari data yang sudah ada:
 * slug dan kategori dari `concerts`, lama tahan dari `HOLD_MINUTES`,
 * format kode dari `createOrder`. Harga tidak ditulis di sini.
 *
 * - Menunggu bayar: `aktif`
 * - Waktu habis: `habis`
 * - Konser tidak dikenal: `kota-tidak-ada`
 * - Data rusak: pakai `seedRawOrder`
 */
export type TestOrderState =
  /** Jakarta, 2 Festival, waktu tahan penuh. */
  | 'aktif'
  /** Seperti `aktif`, sisa 30 detik. */
  | 'hampir-habis'
  /** Seperti `aktif`, lewat 60 detik dari batas. */
  | 'habis'
  /** Lunas, 2 Festival (beberapa tiket satu kategori). */
  | 'lunas'
  /** Lunas, 1 Festival. */
  | 'lunas-satu'
  /** Lunas, 1 Festival + 1 Tribun VIP. */
  | 'lunas-campuran'
  /** Lunas, 2 Festival, tanpa `buyerName`. */
  | 'lunas-tanpa-nama'
  /** Konser yang tidak ada di `concerts`. */
  | 'kota-tidak-ada'
  /** Hanya kategori yang sudah habis, jadi ringkasannya kosong. */
  | 'kategori-habis'
  /** Menunggu bayar, 1 Festival + 1 Tribun VIP. */
  | 'campuran'

/** Nama pembeli contoh, sama dengan `orders.test.ts`. */
export const TEST_BUYER_NAME = 'Rangga Pratama'

const HOLD_MS = HOLD_MINUTES * 60_000
const ALMOST_GONE_MS = 30_000
const EXPIRED_MS = 60_000

function concert(slug: string) {
  const found = concerts.find((item) => item.slug === slug)
  if (!found) throw new Error(`Konser ${slug} tidak ada di data.`)
  return found
}

function category(slug: string, status: 'available' | 'low' | 'sold-out') {
  const found = concert(slug).categories.find((item) => item.status === status)
  if (!found) throw new Error(`Kategori ${status} tidak ada di ${slug}.`)
  return found.id
}

const jakarta = concert('jakarta')
const festival = category('jakarta', 'available')
const vip = category('jakarta', 'low')
const soldOut = category('jakarta', 'sold-out')

/** Kode pesanan dengan format `createOrder`: WALI-<yymmdd>-<4 digit>. */
function orderId(date: string) {
  return `WALI-${date.slice(2).replaceAll('-', '')}-8921`
}

function base(selection: Selection, now: number): Order {
  return {
    id: orderId(jakarta.date),
    concertSlug: jakarta.slug,
    selection,
    holdUntil: now + HOLD_MS,
    status: 'waiting',
  }
}

export function buildTestOrder(
  state: TestOrderState,
  now: number = Date.now(),
): Order {
  switch (state) {
    case 'aktif':
      return base({ [festival]: 2 }, now)
    case 'hampir-habis':
      return {
        ...base({ [festival]: 2 }, now),
        holdUntil: now + ALMOST_GONE_MS,
      }
    case 'habis':
      return { ...base({ [festival]: 2 }, now), holdUntil: now - EXPIRED_MS }
    case 'lunas':
      return {
        ...base({ [festival]: 2 }, now),
        status: 'paid',
        buyerName: TEST_BUYER_NAME,
      }
    case 'lunas-satu':
      return {
        ...base({ [festival]: 1 }, now),
        status: 'paid',
        buyerName: TEST_BUYER_NAME,
      }
    case 'lunas-campuran':
      return {
        ...base({ [festival]: 1, [vip]: 1 }, now),
        status: 'paid',
        buyerName: TEST_BUYER_NAME,
      }
    case 'lunas-tanpa-nama':
      return { ...base({ [festival]: 2 }, now), status: 'paid' }
    case 'kota-tidak-ada':
      return { ...base({ [festival]: 1 }, now), concertSlug: 'medan' }
    case 'kategori-habis':
      return base({ [soldOut]: 1 }, now)
    case 'campuran':
      return base({ [festival]: 1, [vip]: 1 }, now)
  }
}

const SEEDED_KEY = 'konser-wali-demo:test-seeded'

/**
 * Menulis teks ke `sessionStorage` sebelum skrip halaman jalan. Hanya sekali
 * per tab, jadi muat ulang atau perubahan dari halaman (misalnya lunas) tidak
 * tertimpa lagi.
 */
async function seed(page: Page, text: string) {
  await page.addInitScript(
    ([key, seededKey, value]) => {
      if (window.sessionStorage.getItem(seededKey)) return
      window.sessionStorage.setItem(seededKey, '1')
      window.sessionStorage.setItem(key, value)
    },
    [ORDER_STORAGE_KEY, SEEDED_KEY, text] as const,
  )
}

/** Menyiapkan pesanan dummy sebelum `page.goto`. */
export async function seedOrder(
  page: Page,
  state: TestOrderState,
  now: number = Date.now(),
) {
  await seed(page, JSON.stringify(buildTestOrder(state, now)))
}

/** Menyiapkan isi mentah, misalnya JSON rusak, sebelum `page.goto`. */
export async function seedRawOrder(page: Page, text: string) {
  await seed(page, text)
}

/** Seperti `aktif`, tetapi pesanannya sungguh ada di server, jadi bisa dibayar. */
export async function seedServerOrder(page: Page) {
  const selection = { [festival]: 2 }
  const response = await page.request.post('/api/orders', {
    data: { concert: jakarta.slug, tickets: selection },
  })
  const { id, expiresAt } = createOrderResponseSchema.parse(
    await response.json(),
  )
  const order: Order = {
    id,
    concertSlug: jakarta.slug,
    selection,
    holdUntil: expiresAt,
    status: 'waiting',
  }
  await seed(page, JSON.stringify(order))
}
