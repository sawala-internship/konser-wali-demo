import { expect, test, type Page } from '@playwright/test'

async function pickTickets(page: Page) {
  await page.goto('/')
  await page.getByRole('link', { name: 'Pilih Kota Ini: Jakarta' }).click()
  await page.getByRole('button', { name: 'Tambah tiket Festival' }).click()
  await page.getByRole('button', { name: 'Tambah tiket Festival' }).click()
  await page.getByRole('button', { name: 'Lanjut Bayar' }).click()
  await expect(
    page.getByRole('heading', { name: 'Data pembeli' }),
  ).toBeVisible()
}

async function fillBuyer(page: Page, birthDate = '1995-01-01') {
  await page.getByLabel('Nama lengkap').fill('Rangga Pratama')
  await page.getByLabel('Email').fill('rangga@example.com')
  await page.getByLabel('Nomor WhatsApp', { exact: true }).fill('081234567890')
  await page.getByLabel('Tanggal lahir').fill(birthDate)
  await page.getByRole('checkbox', { name: /Saya setuju/ }).click()
}

const payButton = (page: Page) =>
  page.getByRole('button', { name: 'Bayar Sekarang' })

test('membeli dua tiket dari landing sampai berhasil', async ({ page }) => {
  await pickTickets(page)
  await fillBuyer(page)
  await payButton(page).click()
  await expect(page.getByText('Lagi nunggu pembayaranmu.')).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Yeay, tiketmu aman!' }),
  ).toBeVisible()
  await expect(page.getByRole('img', { name: /Kode QR/ })).toHaveCount(2)
})

test('isian tidak hilang saat pembayaran gagal', async ({ page }) => {
  await pickTickets(page)
  await page.goto('/pembayaran?simulasi=gagal')
  await fillBuyer(page)
  await payButton(page).click()
  await expect(page.getByText('Pembayarannya belum berhasil.')).toBeVisible()
  await expect(page.getByLabel('Nama lengkap')).toHaveValue('Rangga Pratama')
  await page.getByRole('button', { name: 'Ganti Metode' }).click()
  await expect(page.getByRole('radio', { name: /QRIS/ })).toBeFocused()
  await payButton(page).click()
  await expect(
    page.getByRole('heading', { name: 'Yeay, tiketmu aman!' }),
  ).toBeVisible()
})

test('meminta persetujuan orang tua di bawah 18 tahun', async ({ page }) => {
  await pickTickets(page)
  await fillBuyer(page, `${new Date().getFullYear() - 15}-01-01`)
  await payButton(page).click()
  await expect(
    page.getByText('Isi nomor orang tua, diawali 08 atau +62.'),
  ).toBeVisible()
})

test('menampilkan waktu habis setelah 15 menit', async ({ page }) => {
  await page.clock.install()
  await pickTickets(page)
  await page.clock.fastForward('15:01')
  await expect(page.getByText('Waktunya habis.')).toBeVisible()
})

test('tanpa pesanan, halaman mengajak memilih tiket', async ({ page }) => {
  for (const path of ['/pembayaran', '/berhasil']) {
    await page.goto(path)
    await expect(page.getByText('Belum ada pesanan.')).toBeVisible()
  }
})

for (const width of [360, 390, 1280]) {
  test(`tidak ada scroll ke samping di ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    const fits = () =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      )
    await page.goto('/')
    expect(await fits()).toBe(true)
    await pickTickets(page)
    expect(await fits()).toBe(true)
    await fillBuyer(page)
    await payButton(page).click()
    await expect(
      page.getByRole('heading', { name: 'Yeay, tiketmu aman!' }),
    ).toBeVisible()
    expect(await fits()).toBe(true)
  })
}
