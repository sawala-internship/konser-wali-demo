import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

import { seedOrder } from './fixtures/order'

const pages: Record<
  string,
  { path: string; prepare?: (page: Page) => Promise<void> }
> = {
  Landing: { path: '/' },
  'Detail event': { path: '/konser/jakarta' },
  Pembayaran: { path: '/pembayaran' },
  'Pembayaran dengan pesanan aktif': {
    path: '/pembayaran',
    prepare: (page) => seedOrder(page, 'aktif'),
  },
  Berhasil: { path: '/berhasil' },
}

for (const [name, { path, prepare }] of Object.entries(pages)) {
  test(`${name} tidak punya masalah aksesibilitas otomatis`, async ({
    page,
  }) => {
    await prepare?.(page)
    await page.goto(path)
    await expect(page.locator('main')).toBeVisible()
    await expect(page.locator('main[aria-busy]')).toHaveCount(0)
    const { violations } = await new AxeBuilder({ page }).analyze()
    const problems = violations.map(
      ({ help, nodes }) => `${help}: ${nodes.map((node) => node.target)}`,
    )
    expect(problems).toEqual([])
  })
}
