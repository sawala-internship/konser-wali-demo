import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { seedOrder, type TestOrderState } from './fixtures/order'

// The /berhasil states that need an order. The state without one is checked in
// accessibility.spec.ts.
const states: TestOrderState[] = [
  'paid-order',
  'active',
  'expired',
  'unknown-city',
]

for (const state of states) {
  for (const width of [390, 1280]) {
    test(`Success (${state}, ${width} px) has no automated accessibility issues`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 })
      await seedOrder(page, state)
      await page.goto('/berhasil')
      await expect(page.locator('main h1')).toBeVisible()
      const { violations } = await new AxeBuilder({ page }).analyze()
      const problems = violations.map(
        ({ help, nodes }) => `${help}: ${nodes.map((node) => node.target)}`,
      )
      expect(problems).toEqual([])
    })
  }
}
