import { defineConfig, devices } from '@playwright/test'

// Setiap run memakai database D1 lokal yang baru, supaya tes stok bisa diulang
// tanpa menunggu tiket dilepas dan tanpa menyentuh data `pnpm dev`.
const state = `.wrangler/e2e/${Date.now()}`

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
  webServer: {
    // Migration dan server harus memakai `--persist-to` yang sama.
    command: `pnpm db:migrate --persist-to ${state} && pnpm exec wrangler dev --config dist/server/wrangler.json --persist-to ${state} --ip 127.0.0.1 --port 3100`,
    url: 'http://127.0.0.1:3100',
    reuseExistingServer: false,
    timeout: 60_000,
    env: { NEXT_TELEMETRY_DISABLED: '1' },
  },
})
