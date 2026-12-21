import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { seedOrder, type TestOrderState } from './fixtures/order'

// Kondisi /berhasil yang butuh pesanan. Kondisi tanpa pesanan sudah dicek di
// aksesibilitas.spec.ts.
const states: TestOrderState[] = ['lunas', 'aktif', 'habis', 'kota-tidak-ada']

for (const state of states) {
  for (const width of [390, 1280]) {
    test(`Berhasil (${state}, ${width} px) tidak punya masalah aksesibilitas otomatis`, async ({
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
