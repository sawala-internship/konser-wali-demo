import type { Page } from '@playwright/test'

// Data modules are imported directly, not through the feature index, so that
// Playwright does not load React components while running tests in Node.
import { concerts } from '@/features/concerts/data/concerts'
import { createOrderResponseSchema } from '@/features/orders/api-contract'
import { ORDER_STORAGE_KEY, type Order } from '@/features/orders/order-store'
import { HOLD_MINUTES, type Selection } from '@/features/orders/rules'

/**
 * Dummy orders for tests. Every value comes from existing data: slugs and
 * categories from `concerts`, the hold from `HOLD_MINUTES`, the ID format from
 * `createOrder`. No prices are written here.
 *
 * - Waiting for payment: `active`
 * - Expired: `expired`
 * - Unknown concert: `unknown-city`
 * - Broken data: use `seedRawOrder`
 */
export type TestOrderState =
  /** Jakarta, 2 Festival, full hold. */
  | 'active'
  /** Like `active`, 30 seconds left. */
  | 'almost-expired'
  /** Like `active`, 60 seconds past the deadline. */
  | 'expired'
  /** Paid, 2 Festival (several tickets in one category). */
  | 'paid-order'
  /** Paid, 1 Festival. */
  | 'paid-single'
  /** Paid, 1 Festival + 1 Tribun VIP. */
  | 'paid-mixed'
  /** Paid, 2 Festival, without `buyerName`. */
  | 'paid-no-name'
  /** A concert that is not in `concerts`. */
  | 'unknown-city'
  /** Only a sold out category, so the summary is empty. */
  | 'sold-out-category'
  /** Waiting, 1 Festival + 1 Tribun VIP. */
  | 'mixed'

/** Sample buyer name, as in `orders.test.ts`. */
export const TEST_BUYER_NAME = 'Rangga Pratama'

const HOLD_MS = HOLD_MINUTES * 60_000
const ALMOST_GONE_MS = 30_000
const EXPIRED_MS = 60_000

function concert(slug: string) {
  const found = concerts.find((item) => item.slug === slug)
  if (!found) throw new Error(`Concert ${slug} is not in the data.`)
  return found
}

function category(slug: string, status: 'available' | 'low' | 'sold-out') {
  const found = concert(slug).categories.find((item) => item.status === status)
  if (!found) throw new Error(`No ${status} category in ${slug}.`)
  return found.id
}

const jakarta = concert('jakarta')
const festival = category('jakarta', 'available')
const vip = category('jakarta', 'low')
const soldOut = category('jakarta', 'sold-out')

/** Order ID in the `createOrder` format: WALI-<yymmdd>-<4 digits>. */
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
    case 'active':
      return base({ [festival]: 2 }, now)
    case 'almost-expired':
      return {
        ...base({ [festival]: 2 }, now),
        holdUntil: now + ALMOST_GONE_MS,
      }
    case 'expired':
      return { ...base({ [festival]: 2 }, now), holdUntil: now - EXPIRED_MS }
    case 'paid-order':
      return {
        ...base({ [festival]: 2 }, now),
        status: 'paid',
        buyerName: TEST_BUYER_NAME,
      }
    case 'paid-single':
      return {
        ...base({ [festival]: 1 }, now),
        status: 'paid',
        buyerName: TEST_BUYER_NAME,
      }
    case 'paid-mixed':
      return {
        ...base({ [festival]: 1, [vip]: 1 }, now),
        status: 'paid',
        buyerName: TEST_BUYER_NAME,
      }
    case 'paid-no-name':
      return { ...base({ [festival]: 2 }, now), status: 'paid' }
    case 'unknown-city':
      return { ...base({ [festival]: 1 }, now), concertSlug: 'medan' }
    case 'sold-out-category':
      return base({ [soldOut]: 1 }, now)
    case 'mixed':
      return base({ [festival]: 1, [vip]: 1 }, now)
  }
}

const SEEDED_KEY = 'konser-wali-demo:test-seeded'

/**
 * Writes text to `sessionStorage` before the page scripts run. Only once per
 * tab, so a reload or a change made by the page (such as paid) is not
 * overwritten.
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

/** Seeds a dummy order before `page.goto`. */
export async function seedOrder(
  page: Page,
  state: TestOrderState,
  now: number = Date.now(),
) {
  await seed(page, JSON.stringify(buildTestOrder(state, now)))
}

/** Seeds raw content, such as broken JSON, before `page.goto`. */
export async function seedRawOrder(page: Page, text: string) {
  await seed(page, text)
}

/** Like `active`, but the order really exists on the server, so it can be paid. */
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
