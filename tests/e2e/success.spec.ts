import { readFile } from 'node:fs/promises'

import { expect, test, type Page } from '@playwright/test'

import {
  buildTestOrder,
  seedOrder,
  seedRawOrder,
  TEST_BUYER_NAME,
} from './fixtures/order'

function qrImages(page: Page) {
  return page.getByRole('img', { name: /QR tiket/ })
}

async function expectNoTickets(page: Page) {
  await expect(qrImages(page)).toHaveCount(0)
  await expect(page.getByText('Pemegang')).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: 'Download E-Ticket' }),
  ).toHaveCount(0)
}

test.describe('success: paid order', () => {
  test('order number, concert, holder and a different QR per ticket', async ({
    page,
  }) => {
    const order = buildTestOrder('paid-order')
    await seedOrder(page, 'paid-order')
    await page.goto('/berhasil')

    await expect(
      page.getByRole('heading', { level: 1, name: 'Yeay, tiketmu aman!' }),
    ).toBeVisible()
    await expect(page.getByText(order.id, { exact: true })).toBeVisible()
    await expect(page.getByText(`#${order.id}`)).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'E-Ticket Kamu (2 Tiket)' }),
    ).toBeVisible()
    await expect(
      page.getByText('Wali Live in Jakarta · 14 Jun 2026'),
    ).toHaveCount(2)
    await expect(page.getByText(TEST_BUYER_NAME)).toHaveCount(2)
    await expect(page.getByText(`${order.id}-1`)).toBeVisible()
    await expect(page.getByText(`${order.id}-2`)).toBeVisible()

    const images = qrImages(page)
    await expect(images).toHaveCount(2)
    const drawings = await images.evaluateAll((nodes) =>
      nodes.map((node) => node.innerHTML),
    )
    expect(new Set(drawings).size).toBe(2)
  })

  test('the QR warning comes before the first QR', async ({ page }) => {
    await seedOrder(page, 'paid-order')
    await page.goto('/berhasil')
    const warning = page.getByRole('note')
    await expect(warning).toHaveText(
      'Jangan pamer QR di medsos, ya. Nanti dipakai orang lain.',
    )
    const before = await warning.evaluate((note) => {
      const firstQr = document.querySelector('[aria-label^="QR tiket"]')
      return Boolean(
        firstQr &&
        note.compareDocumentPosition(firstQr) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      )
    })
    expect(before).toBe(true)
  })

  test('one ticket', async ({ page }) => {
    const order = buildTestOrder('paid-single')
    await seedOrder(page, 'paid-single')
    await page.goto('/berhasil')
    await expect(page.getByText('Tiket 1 dari 1')).toBeVisible()
    await expect(qrImages(page)).toHaveCount(1)
    await expect(page.getByText(`${order.id}-1`)).toBeVisible()
  })

  test('two categories', async ({ page }) => {
    await seedOrder(page, 'paid-mixed')
    await page.goto('/berhasil')
    await expect(page.getByText('Festival (Berdiri)')).toBeVisible()
    await expect(page.getByText('Tribun VIP (Duduk)')).toBeVisible()
    await expect(qrImages(page)).toHaveCount(2)
  })

  test('no name: tickets show, the holder line does not', async ({ page }) => {
    await seedOrder(page, 'paid-no-name')
    await page.goto('/berhasil')
    await expect(qrImages(page)).toHaveCount(2)
    await expect(page.getByText('Pemegang')).toHaveCount(0)
  })

  test('the event day guide comes only from concert data', async ({ page }) => {
    await seedOrder(page, 'paid-order')
    await page.goto('/berhasil')
    await expect(
      page.getByRole('heading', { name: 'Open gate 16.30' }),
    ).toBeVisible()
    await expect(page.getByText(/KTP|gelang/i)).toHaveCount(0)
  })
})

test.describe('success: actions', () => {
  test('Simpan ke Kalender downloads an .ics with the right date', async ({
    page,
  }) => {
    const order = buildTestOrder('paid-order')
    await seedOrder(page, 'paid-order')
    await page.goto('/berhasil')
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Simpan ke Kalender' }).click(),
    ])
    expect(download.suggestedFilename()).toBe('jakarta-2026-06-14.ics')
    const file = await readFile(await download.path(), 'utf8')
    expect(file).toContain('DTSTART;TZID=Asia/Jakarta:20260614T200000')
    expect(file).not.toContain('DTEND')
    expect(file).toContain('Open gate 16.30 WIB')
    expect(file).not.toContain(`${order.id}-1`)
    await expect(page.getByRole('status')).toHaveCount(0)
  })

  test('Bagikan ke WhatsApp without order number, ticket code or QR', async ({
    page,
  }) => {
    const order = buildTestOrder('paid-order')
    await seedOrder(page, 'paid-order')
    await page.goto('/berhasil')
    const link = page.getByRole('link', { name: /Bagikan ke WhatsApp/ })
    await expect(link).toHaveAttribute('target', '_blank')
    const text = decodeURIComponent((await link.getAttribute('href')) ?? '')
    expect(text).toContain(
      'Aku nonton Wali Live in Jakarta di Tennis Indoor Senayan, Minggu, 14 Jun 2026. Yuk, ikut!',
    )
    expect(text).toContain('/konser/jakarta')
    expect(text).not.toContain(order.id)
    expect(text).not.toMatch(/QR/i)
  })

  test('Download E-Ticket opens print with one ticket per page', async ({
    page,
  }) => {
    await seedOrder(page, 'paid-order')
    await page.goto('/berhasil')
    await page.evaluate(() => {
      const counter = window as unknown as { printed: number }
      counter.printed = 0
      window.print = () => {
        counter.printed += 1
      }
    })
    await page.getByRole('button', { name: 'Download E-Ticket' }).click()
    expect(
      await page.evaluate(
        () => (window as unknown as { printed: number }).printed,
      ),
    ).toBe(1)

    await page.emulateMedia({ media: 'print' })
    await expect(
      page.getByRole('button', { name: 'Download E-Ticket' }),
    ).toBeHidden()
    await expect(
      page.getByRole('heading', { name: 'Panduan hari-H' }),
    ).toBeHidden()
    await expect(page.getByRole('banner')).toBeHidden()
    await expect(page.getByRole('note')).toBeVisible()
    await expect(qrImages(page).first()).toBeVisible()
    const colors = await page.evaluate(() => ({
      body: getComputedStyle(document.body).color,
      background: getComputedStyle(document.body).backgroundColor,
    }))
    expect(colors.background).toBe('rgb(255, 255, 255)')
    expect(colors.body).toBe('rgb(4, 5, 6)')

    const pdf = (await page.pdf({ format: 'A4' })).toString('latin1')
    const pages = pdf.match(/\/Type\s*\/Page[^s]/g) ?? []
    expect(pages).toHaveLength(2)
  })

  test('every action is reachable with the keyboard', async ({ page }) => {
    await seedOrder(page, 'paid-order')
    await page.goto('/berhasil')
    await expect(qrImages(page)).toHaveCount(2)
    const names: string[] = []
    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press('Tab')
      names.push(
        await page.evaluate(
          () => document.activeElement?.textContent?.trim() ?? '',
        ),
      )
    }
    for (const name of [
      'WALI LIVE',
      'Kembali ke Beranda',
      'Download E-Ticket',
      'Simpan ke Kalender',
    ]) {
      expect(names).toContain(name)
    }
    expect(names.some((name) => name.startsWith('Bagikan ke WhatsApp'))).toBe(
      true,
    )
  })
})

test.describe('success: no tickets without a paid order', () => {
  test('no order', async ({ page }) => {
    await page.goto('/berhasil')
    await expect(page.getByText('Belum ada pesanan.')).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'Lihat Jadwal' }),
    ).toHaveAttribute('href', '/#jadwal')
    await expectNoTickets(page)
  })

  test('broken data', async ({ page }) => {
    await seedRawOrder(page, '{broken')
    await page.goto('/berhasil')
    await expect(page.getByText('Belum ada pesanan.')).toBeVisible()
    await expectNoTickets(page)
  })

  test('waiting for payment', async ({ page }) => {
    await seedOrder(page, 'active')
    await page.goto('/berhasil')
    await expect(page.getByText('Lagi nunggu pembayaranmu.')).toBeVisible()
    await expect(page.getByText(/update sendiri/)).toHaveCount(0)
    await expect(
      page.getByRole('link', { name: 'Lanjut Bayar' }),
    ).toHaveAttribute('href', '/pembayaran')
    await expectNoTickets(page)
  })

  test('expired', async ({ page }) => {
    await seedOrder(page, 'expired')
    await page.goto('/berhasil')
    await expect(page.getByText('Waktunya habis.')).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'Pilih Tiket Lagi' }),
    ).toHaveAttribute('href', '/konser/jakarta')
    await expectNoTickets(page)
  })

  test('unknown concert', async ({ page }) => {
    await seedOrder(page, 'unknown-city')
    await page.goto('/berhasil')
    await expect(
      page.getByText('Tiketmu belum bisa ditampilkan.'),
    ).toBeVisible()
    await expectNoTickets(page)
  })
})

test.describe('success: screen widths', () => {
  for (const width of [360, 390, 1280]) {
    test(`no sideways scroll at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await seedOrder(page, 'paid-order')
      await page.goto('/berhasil')
      await expect(qrImages(page)).toHaveCount(2)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )
      expect(overflow).toBeLessThanOrEqual(0)
    })
  }
})
