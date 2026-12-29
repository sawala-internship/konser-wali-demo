import { defineConfig, devices } from '@playwright/test'

// Setiap run memakai database D1 lokal yang baru, supaya tes stok bisa diulang
// tanpa menunggu tiket dilepas dan tanpa menyentuh data `pnpm dev`.
// Tes membaca nilainya lewat `E2E_D1_STATE`, yang diwarisi proses pekerja.
process.env.E2E_D1_STATE ??= `.wrangler/e2e/${Date.now()}`
const state = process.env.E2E_D1_STATE

/** Worker hasil build dengan database sendiri. */
function worker(persistTo: string, port: number, options = '') {
  const url = `http://127.0.0.1:${port}`
  return {
    // Migration dan server harus memakai `--persist-to` yang sama.
    command: `pnpm db:migrate --persist-to ${persistTo} && pnpm exec wrangler dev --config dist/server/wrangler.json --persist-to ${persistTo} --ip 127.0.0.1 --port ${port} ${options}`,
    url,
    reuseExistingServer: false,
    timeout: 60_000,
    env: { NEXT_TELEMETRY_DISABLED: '1' },
  }
}

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:3100',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    worker(state, 3100),
    // Server kedua untuk menguji opsi tahan 1 menit.
    worker(`${state}-1m`, 3101, '--var LOCAL_HOLD_ONE_MINUTE:1'),
  ],
})
