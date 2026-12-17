import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const pages = {
  Landing: '/',
  'Detail event': '/konser/jakarta',
  Pembayaran: '/pembayaran',
  Berhasil: '/berhasil',
}

for (const [name, path] of Object.entries(pages)) {
  test(`${name} tidak punya masalah aksesibilitas otomatis`, async ({
    page,
  }) => {
    await page.goto(path)
    await expect(page.locator('main')).toBeVisible()
    const { violations } = await new AxeBuilder({ page }).analyze()
    const problems = violations.map(
      ({ help, nodes }) => `${help}: ${nodes.map((node) => node.target)}`,
    )
    expect(problems).toEqual([])
  })
}
