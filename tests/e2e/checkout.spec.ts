import { expect, type Page, test } from '@playwright/test'

// Data modules are imported directly, not through the feature index, so that
// Playwright does not load React components.
import { concerts } from '@/features/concerts/data/concerts'
import { ORDER_STORAGE_KEY } from '@/features/orders/order-store'
import { getOrderSummary } from '@/features/orders/rules'
import { formatRupiah } from '@/lib/format'

import {
  buildTestOrder,
  seedOrder,
  seedRawOrder,
  seedServerOrder,
  type TestOrderState,
} from './fixtures/order'

const viewports = {
  phone: { width: 390, height: 844 },
  desktop: { width: 1280, height: 900 },
}

function totalOf(state: TestOrderState) {
  const order = buildTestOrder(state, 0)
  const concert = concerts.find((item) => item.slug === order.concertSlug)
  if (!concert) throw new Error('Concert not found.')
  return formatRupiah(getOrderSummary(concert, order.selection).total)
}

async function fillValid(page: Page, birthDate = '1995-01-01') {
  await page.getByLabel('Nama lengkap').fill('Rangga Pratama')
  await page.getByLabel('Email').fill('rangga@example.com')
  await page.getByLabel('Nomor WhatsApp', { exact: true }).fill('081234567890')
  await page.getByLabel('Tanggal lahir').fill(birthDate)
  await page.getByLabel(/Saya setuju/).check()
}

function payButton(page: Page) {
  return page.getByRole('button', { name: 'Bayar Sekarang' })
}

function storedStatus(page: Page) {
  return page.evaluate((key) => {
    const text = window.sessionStorage.getItem(key)
    return text ? (JSON.parse(text) as { status: string }).status : null
  }, ORDER_STORAGE_KEY)
}

for (const [device, viewport] of Object.entries(viewports)) {
  test.describe(`payment on ${device} (${viewport.width} px)`, () => {
    test.use({ viewport })

    test('an active order shows the form, countdown and matching total', async ({
      page,
    }) => {
      await seedOrder(page, 'active')
      await page.goto('/pembayaran')

      await expect(
        page.getByRole('heading', { name: 'Data pembeli' }),
      ).toBeVisible()
      await expect(page.getByText('WALI-260614-8921')).toBeVisible()
      await expect(
        page
          .getByText(/^Tiketmu kami tahan 1[45]:\d\d lagi\.$/)
          .filter({ visible: true })
          .first(),
      ).toBeVisible()
      await expect(page.getByRole('radio', { name: 'QRIS' })).toBeChecked()
      await expect(page.getByRole('link', { name: /Kembali/ })).toHaveAttribute(
        'href',
        '/konser/jakarta',
      )

      const total = page.getByText(totalOf('active'), { exact: true })
      // Phone: summary and pay bar. Desktop: summary only, the button is in its
      // card.
      await expect(total).toHaveCount(device === 'phone' ? 2 : 1)
      await expect(payButton(page)).toHaveCount(1)
      await expect(page.locator('footer')).toHaveCount(0)
    })

    test('invalid fields show messages and focus the first one', async ({
      page,
    }) => {
      await seedOrder(page, 'active')
      await page.goto('/pembayaran')
      await page.getByLabel('Email').fill('rangga@')
      await payButton(page).click()

      await expect(page.getByLabel('Nama lengkap')).toBeFocused()
      await expect(
        page.getByText('Namanya minimal 3 karakter, ya.'),
      ).toBeVisible()
      await expect(
        page.getByText('Emailnya kayaknya ada yang typo, cek lagi ya.'),
      ).toBeVisible()
      await expect(page.getByLabel('Email')).toHaveAttribute(
        'aria-invalid',
        'true',
      )
      expect(await storedStatus(page)).toBe('waiting')
    })

    test('under 18 asks for parental consent, then clears it', async ({
      page,
    }) => {
      const year = new Date().getFullYear()
      await seedOrder(page, 'active')
      await page.goto('/pembayaran')
      await fillValid(page, `${year - 15}-01-01`)

      const consent = page.getByLabel(/Orang tua\/wali menyetujui/)
      const contact = page.getByLabel('Nomor WhatsApp orang tua / wali')
      await expect(
        page.getByRole('heading', { name: 'Persetujuan orang tua' }),
      ).toBeVisible()
      await payButton(page).click()
      await expect(
        page.getByText(
          'Kamu di bawah 18 tahun, jadi perlu persetujuan orang tua.',
        ),
      ).toBeVisible()
      await expect(
        page.getByText('Isi nomor orang tua, diawali 08 atau +62.'),
      ).toBeVisible()
      expect(await storedStatus(page)).toBe('waiting')

      await consent.check()
      await contact.fill('081111111111')
      await page.getByLabel('Tanggal lahir').fill(`${year - 20}-01-01`)
      await expect(consent).toHaveCount(0)

      await page.getByLabel('Tanggal lahir').fill(`${year - 15}-01-01`)
      await expect(consent).not.toBeChecked()
      await expect(contact).toHaveValue('')
    })

    test('a double click charges once and opens the success page', async ({
      page,
    }) => {
      await seedServerOrder(page)
      await page.goto('/pembayaran')
      await fillValid(page)

      await payButton(page).dblclick()
      await expect(page.getByText('Lagi nunggu pembayaranmu.')).toHaveCount(1)
      await expect(page.getByRole('status')).toContainText(
        'Halaman ini update sendiri, kok.',
      )
      await expect(payButton(page)).toBeDisabled()

      await page.waitForURL('**/berhasil')
      expect(await storedStatus(page)).toBe('paid')
    })

    test('failure keeps the values, Coba Lagi fails again, Ganti Metode moves focus', async ({
      page,
    }) => {
      await seedOrder(page, 'active')
      await page.goto('/pembayaran?simulasi=gagal')
      await fillValid(page)
      await page.getByLabel('Email').press('Enter')

      const alert = page
        .getByRole('alert')
        .filter({ hasText: 'Pembayarannya belum berhasil.' })
      const title = page.getByRole('heading', {
        name: 'Pembayarannya belum berhasil.',
      })
      await expect(title).toBeVisible()
      await expect(title).toBeFocused()
      await expect(alert).toContainText('Coba lagi atau ganti metode, yuk.')
      await expect(page.getByLabel('Nama lengkap')).toHaveValue(
        'Rangga Pratama',
      )
      await expect(page.getByLabel(/Saya setuju/)).toBeChecked()
      await expect(payButton(page)).toBeEnabled()

      await alert.getByRole('button', { name: 'Coba Lagi' }).click()
      await expect(page.getByText('Lagi nunggu pembayaranmu.')).toBeVisible()
      await expect(title).toBeVisible()
      expect(await storedStatus(page)).toBe('waiting')

      await alert.getByRole('button', { name: 'Ganti Metode' }).click()
      await expect(page.getByRole('radio', { name: 'QRIS' })).toBeFocused()
      await page.keyboard.down('ArrowDown')
      await page.waitForTimeout(80)
      await page.keyboard.up('ArrowDown')
      await expect(
        page.getByRole('radio', { name: 'Virtual Account' }),
      ).toBeChecked()
    })

    test('expiry while open replaces the form and moves focus', async ({
      page,
    }) => {
      const now = Date.now()
      await page.clock.install({ time: now })
      await seedOrder(page, 'active', now)
      await page.goto('/pembayaran')
      await expect(
        page.getByRole('heading', { name: 'Data pembeli' }),
      ).toBeVisible()

      const announcer = page.locator('p[aria-live="polite"]')
      await expect(announcer).toHaveText('')
      await page.clock.fastForward('14:00')
      await expect(announcer).toHaveText('Tiketmu kami tahan 01:00 lagi.')
      await page.clock.fastForward('00:20')
      await expect(announcer).toHaveText('Tiketmu kami tahan 01:00 lagi.')

      await page.clock.fastForward('00:45')
      const title = page.getByRole('heading', { name: 'Waktunya habis.' })
      await expect(title).toBeFocused()
      await expect(
        page.getByRole('alert').filter({ hasText: 'Waktunya habis.' }),
      ).toContainText('Pilih tiket lagi, ya.')
      await expect(page.getByText(/Tiketmu kami tahan/)).toHaveCount(0)
      await expect(
        page.getByRole('heading', { name: 'Data pembeli' }),
      ).toHaveCount(0)
      await expect(
        page.getByRole('link', { name: 'Pilih Tiket Lagi' }),
      ).toHaveAttribute('href', '/konser/jakarta')
    })
  })
}

test.describe('other states', () => {
  test.use({ viewport: viewports.phone })

  test('an expired order shows the expired card on open', async ({ page }) => {
    await seedOrder(page, 'expired')
    await page.goto('/pembayaran')
    await expect(
      page.getByRole('heading', { name: 'Waktunya habis.' }),
    ).toBeVisible()
    await expect(page.getByText(/Tiketmu kami tahan/)).toHaveCount(0)
    await expect(payButton(page)).toHaveCount(0)
  })

  test('with 30 seconds left the form still works', async ({ page }) => {
    await seedOrder(page, 'almost-expired')
    await page.goto('/pembayaran')
    await expect(
      page
        .getByText(/^Tiketmu kami tahan 00:\d\d lagi\.$/)
        .filter({ visible: true })
        .first(),
    ).toBeVisible()
    await expect(payButton(page)).toBeVisible()
  })

  test('a paid order goes to the success page', async ({ page }) => {
    await seedOrder(page, 'paid-order')
    await page.goto('/pembayaran')
    await page.waitForURL('**/berhasil')
  })

  test('several categories show as summary lines', async ({ page }) => {
    await seedOrder(page, 'mixed')
    await page.goto('/pembayaran')
    const jakarta = concerts.find((item) => item.slug === 'jakarta')
    if (!jakarta) throw new Error('Concert jakarta not found.')
    const { lines } = getOrderSummary(
      jakarta,
      buildTestOrder('mixed', 0).selection,
    )
    expect(lines).toHaveLength(2)
    for (const line of lines) {
      await expect(
        page.getByText(`${line.quantity}× ${line.name}`),
      ).toBeVisible()
    }
    await expect(page.getByText(totalOf('mixed'), { exact: true })).toHaveCount(
      2,
    )
  })

  const emptyCases: [string, (page: Page) => Promise<void>][] = [
    ['no order', async () => {}],
    ['unknown concert', (page) => seedOrder(page, 'unknown-city')],
    [
      'only a sold out category',
      (page) => seedOrder(page, 'sold-out-category'),
    ],
    ['broken data', (page) => seedRawOrder(page, '{broken')],
  ]

  for (const [name, prepare] of emptyCases) {
    test(`${name} asks to choose tickets`, async ({ page }) => {
      await prepare(page)
      await page.goto('/pembayaran')
      await expect(page.getByText('Belum ada pesanan.')).toBeVisible()
      await expect(
        page.getByRole('link', { name: 'Lihat Jadwal' }),
      ).toHaveAttribute('href', '/#jadwal')
      await expect(page.getByRole('link', { name: /Kembali/ })).toHaveAttribute(
        'href',
        '/#jadwal',
      )
      await expect(page.getByText(/Tiketmu kami tahan/)).toHaveCount(0)
      await expect(payButton(page)).toHaveCount(0)
    })
  }

  for (const state of ['active', 'expired', 'unknown-city'] as const) {
    test(`no sideways scroll at 360 px (${state})`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 })
      await seedOrder(page, state)
      await page.goto('/pembayaran')
      await expect(page.locator('main')).not.toHaveAttribute('aria-busy')
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      )
      expect(overflow).toBe(0)
    })
  }

  test('every field is reachable with Tab and has a 44 px touch area', async ({
    page,
  }) => {
    await seedOrder(page, 'active')
    await page.goto('/pembayaran')
    await expect(payButton(page)).toBeVisible()

    const reached = new Set<string>()
    for (let step = 0; step < 30; step += 1) {
      await page.keyboard.press('Tab')
      const id = await page.evaluate(() => {
        const element = document.activeElement
        return element?.id || element?.getAttribute('aria-label') || ''
      })
      if (id) reached.add(id)
    }
    for (const id of [
      'Kembali ke pemilihan tiket',
      'pembeli-name',
      'pembeli-email',
      'pembeli-whatsapp',
      'pembeli-birthDate',
      'cara-bayar-qris',
      'pembeli-terms',
    ]) {
      expect(reached, id).toContain(id)
    }

    for (const target of [
      page.getByRole('link', { name: 'Kembali ke pemilihan tiket' }),
      page.getByLabel('Nama lengkap'),
      payButton(page),
    ]) {
      const box = await target.boundingBox()
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
    }
  })
})
