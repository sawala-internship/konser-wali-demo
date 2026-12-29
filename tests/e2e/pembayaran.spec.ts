import { expect, type Page, test } from '@playwright/test'

// Modul data diimpor langsung, bukan lewat index fitur, supaya Playwright
// tidak ikut memuat komponen React.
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
  hp: { width: 390, height: 844 },
  desktop: { width: 1280, height: 900 },
}

function totalOf(state: TestOrderState) {
  const order = buildTestOrder(state, 0)
  const concert = concerts.find((item) => item.slug === order.concertSlug)
  if (!concert) throw new Error('Konser tidak ada.')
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
  test.describe(`pembayaran di ${device} (${viewport.width} px)`, () => {
    test.use({ viewport })

    test('pesanan aktif menampilkan form, hitung mundur, dan total yang sama', async ({
      page,
    }) => {
      await seedOrder(page, 'aktif')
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

      const total = page.getByText(totalOf('aktif'), { exact: true })
      // HP: ringkasan dan bar bayar. Desktop: ringkasan saja, tombol ada di
      // kartunya.
      await expect(total).toHaveCount(device === 'hp' ? 2 : 1)
      await expect(payButton(page)).toHaveCount(1)
      await expect(page.locator('footer')).toHaveCount(0)
    })

    test('isian salah menampilkan pesan dan fokus ke isian pertama', async ({
      page,
    }) => {
      await seedOrder(page, 'aktif')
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

    test('di bawah 18 tahun meminta izin orang tua, lalu mengosongkannya', async ({
      page,
    }) => {
      const year = new Date().getFullYear()
      await seedOrder(page, 'aktif')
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

    test('klik ganda hanya membuat satu tagihan lalu ke halaman berhasil', async ({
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

    test('gagal menyimpan isian, Coba Lagi tetap gagal, Ganti Metode memindah fokus', async ({
      page,
    }) => {
      await seedOrder(page, 'aktif')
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

    test('waktu habis saat halaman terbuka mengganti form dan memindah fokus', async ({
      page,
    }) => {
      const now = Date.now()
      await page.clock.install({ time: now })
      await seedOrder(page, 'aktif', now)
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

test.describe('kondisi lain', () => {
  test.use({ viewport: viewports.hp })

  test('pesanan kedaluwarsa saat dibuka menampilkan kartu waktu habis', async ({
    page,
  }) => {
    await seedOrder(page, 'habis')
    await page.goto('/pembayaran')
    await expect(
      page.getByRole('heading', { name: 'Waktunya habis.' }),
    ).toBeVisible()
    await expect(page.getByText(/Tiketmu kami tahan/)).toHaveCount(0)
    await expect(payButton(page)).toHaveCount(0)
  })

  test('sisa 30 detik masih bisa mengisi form', async ({ page }) => {
    await seedOrder(page, 'hampir-habis')
    await page.goto('/pembayaran')
    await expect(
      page
        .getByText(/^Tiketmu kami tahan 00:\d\d lagi\.$/)
        .filter({ visible: true })
        .first(),
    ).toBeVisible()
    await expect(payButton(page)).toBeVisible()
  })

  test('pesanan lunas diarahkan ke halaman berhasil', async ({ page }) => {
    await seedOrder(page, 'lunas')
    await page.goto('/pembayaran')
    await page.waitForURL('**/berhasil')
  })

  test('beberapa kategori tampil sebagai baris ringkasan', async ({ page }) => {
    await seedOrder(page, 'campuran')
    await page.goto('/pembayaran')
    const jakarta = concerts.find((item) => item.slug === 'jakarta')
    if (!jakarta) throw new Error('Konser jakarta tidak ada.')
    const { lines } = getOrderSummary(
      jakarta,
      buildTestOrder('campuran', 0).selection,
    )
    expect(lines).toHaveLength(2)
    for (const line of lines) {
      await expect(
        page.getByText(`${line.quantity}× ${line.name}`),
      ).toBeVisible()
    }
    await expect(
      page.getByText(totalOf('campuran'), { exact: true }),
    ).toHaveCount(2)
  })

  const emptyCases: [string, (page: Page) => Promise<void>][] = [
    ['tanpa pesanan', async () => {}],
    ['konser tidak dikenal', (page) => seedOrder(page, 'kota-tidak-ada')],
    ['hanya kategori habis', (page) => seedOrder(page, 'kategori-habis')],
    ['data rusak', (page) => seedRawOrder(page, '{rusak')],
  ]

  for (const [name, prepare] of emptyCases) {
    test(`${name} mengajak memilih tiket`, async ({ page }) => {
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

  for (const state of ['aktif', 'habis', 'kota-tidak-ada'] as const) {
    test(`tidak ada scroll ke samping di 360 px (${state})`, async ({
      page,
    }) => {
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

  test('semua isian bisa dicapai dengan Tab dan punya area sentuh 44 px', async ({
    page,
  }) => {
    await seedOrder(page, 'aktif')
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
