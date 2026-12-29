import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { concerts } from '../../src/features/concerts/data/concerts'

const jakarta = concerts.find((concert) => concert.slug === 'jakarta')!

async function expectNoAxeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  const problems = violations.map(
    ({ help, nodes }) => `${help}: ${nodes.map((node) => node.target)}`,
  )
  expect(problems).toEqual([])
}

async function expectNoHorizontalScroll(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(scrollWidth).toBe(clientWidth)
}

const summary = (page: Page) =>
  page.getByRole('region', { name: 'Ringkasan pilihan' })
const cta = (page: Page) => page.getByRole('button', { name: 'Lanjut Bayar' })
const plus = (page: Page, name: string) =>
  page.getByRole('button', { name: `Tambah tiket ${name}` })
const minus = (page: Page, name: string) =>
  page.getByRole('button', { name: `Kurangi tiket ${name}` })

test.describe('Event detail', () => {
  test('shows the city information from the data', async ({ page }) => {
    await page.goto('/konser/jakarta', { waitUntil: 'networkidle' })
    await expect(page).toHaveTitle(/Wali Live in Jakarta/)
    await expect(
      page.getByRole('heading', { level: 1, name: jakarta.title }),
    ).toBeVisible()
    await expect(page.getByText('Minggu, 14 Jun 2026').first()).toBeVisible()
    await expect(
      page.getByText(`Gate ${jakarta.gateTime} · Mulai ${jakarta.startTime}`),
    ).toBeVisible()
    await expect(page.getByText(jakarta.venue.address)).toBeVisible()

    const map = page.getByRole('link', { name: /^Peta/ })
    await expect(map).toHaveAttribute('href', jakarta.venue.mapUrl)
    await expect(map).toHaveAttribute('target', '_blank')
    await expect(map).toHaveAccessibleName(/membuka tab baru/)

    await expect(
      page.getByRole('link', { name: 'Kembali ke jadwal konser' }),
    ).toHaveAttribute('href', '/#jadwal')
    await expectNoAxeViolations(page)
  })

  test('limit of 4 tickets with the keyboard at 390 px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/konser/jakarta', { waitUntil: 'networkidle' })
    await expect(cta(page)).toBeDisabled()

    await plus(page, 'Festival (Berdiri)').focus()
    for (let i = 0; i < 3; i++) await page.keyboard.press('Enter')
    await plus(page, 'Tribun VIP (Duduk)').focus()
    await page.keyboard.press('Space')

    await expect(
      page.getByText('Maksimal 4 tiket per orang, biar yang lain kebagian.'),
    ).toBeVisible()
    await expect(plus(page, 'Festival (Berdiri)')).toBeDisabled()
    await expect(plus(page, 'Tribun VIP (Duduk)')).toBeDisabled()
    await expect(minus(page, 'Tribun VIP (Duduk)')).toBeFocused()
    await expect(summary(page)).toContainText('4 tiket dipilih')
    await expect(summary(page)).toContainText('Rp 875.000')
    await expectNoAxeViolations(page)

    await page.keyboard.press('Enter')
    await expect(
      page.getByText('Maksimal 4 tiket per orang, biar yang lain kebagian.'),
    ).toBeHidden()
    await expect(plus(page, 'Festival (Berdiri)')).toBeEnabled()
  })

  test('a sold out category cannot be chosen', async ({ page }) => {
    await page.goto('/konser/jakarta', { waitUntil: 'networkidle' })
    await expect(
      page.getByRole('button', { name: /Tribun Reguler/ }),
    ).toHaveCount(0)
    await expect(
      page.getByText('Yah, kategori ini udah ludes. Cek yang lain, yuk!'),
    ).toBeVisible()
  })

  test('a fully sold out city still shows and cannot continue', async ({
    page,
  }) => {
    await page.goto('/konser/surabaya')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Wali Live in Surabaya',
    )
    await expect(page.getByRole('button', { name: /^Tambah/ })).toHaveCount(0)
    await expect(summary(page)).toContainText('Sold out')
    await expect(cta(page)).toBeDisabled()
    await expectNoAxeViolations(page)
  })

  test('continue creates an order and opens /pembayaran', async ({ page }) => {
    await page.goto('/konser/bandung', { waitUntil: 'networkidle' })
    await plus(page, 'Festival (Berdiri)').click()
    await cta(page).click()
    await expect(page).toHaveURL('/pembayaran')

    await page.goto('/konser/jakarta', { waitUntil: 'networkidle' })
    await expect(summary(page)).toContainText('Pilih tiketnya dulu, ya.')
    await plus(page, 'Festival (Berdiri)').click()
    await plus(page, 'Festival (Berdiri)').click()
    await expect(summary(page)).toContainText('Rp 350.000')
    await cta(page).click()
    await expect(page).toHaveURL('/pembayaran')
  })

  test('a save failure shows a message and stays on the page', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const setItem = Storage.prototype.setItem
      Storage.prototype.setItem = function (key: string, value: string) {
        if (key.startsWith('konser-wali-demo:order')) {
          throw new DOMException('full', 'QuotaExceededError')
        }
        return setItem.call(this, key, value)
      }
    })
    await page.goto('/konser/jakarta', { waitUntil: 'networkidle' })
    await plus(page, 'Festival (Berdiri)').click()
    await cta(page).click()

    await expect(
      page.getByText('Pesananmu belum tersimpan. Coba lagi, ya.'),
    ).toBeVisible()
    await expect(page).toHaveURL('/konser/jakarta')
    await expect(summary(page)).toContainText('1 tiket dipilih')
    await expect(cta(page)).toBeEnabled()
  })

  test('retrying after a storage failure sends only one order', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const setItem = Storage.prototype.setItem
      let failures = 1
      Storage.prototype.setItem = function (key: string, value: string) {
        if (key.startsWith('konser-wali-demo:order') && failures-- > 0) {
          throw new DOMException('full', 'QuotaExceededError')
        }
        return setItem.call(this, key, value)
      }
    })
    let posts = 0
    page.on('request', (request) => {
      if (request.url().endsWith('/api/orders')) posts += 1
    })
    await page.goto('/konser/jakarta', { waitUntil: 'networkidle' })
    await plus(page, 'Festival (Berdiri)').click()
    await cta(page).click()
    await expect(
      page.getByText('Pesananmu belum tersimpan. Coba lagi, ya.'),
    ).toBeVisible()

    await cta(page).click()
    await expect(page).toHaveURL('/pembayaran')
    await expect(
      page.getByRole('heading', { name: 'Data pembeli' }),
    ).toBeVisible()
    expect(posts).toBe(1)
  })

  test('an unknown city shows 404', async ({ page }) => {
    for (const path of ['/konser/medan', '/konser/JAKARTA']) {
      const response = await page.goto(path)
      expect(response?.status()).toBe(404)
      await expect(
        page.getByRole('heading', { name: 'Halamannya nggak ketemu' }),
      ).toBeVisible()
    }
    await expectNoAxeViolations(page)
  })

  for (const width of [360, 390, 1280]) {
    test(`no sideways scroll at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      for (const concert of concerts) {
        await page.goto(`/konser/${concert.slug}`)
        await expectNoHorizontalScroll(page)
      }
    })
  }
})
