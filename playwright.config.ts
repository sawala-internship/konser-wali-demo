import { defineConfig, devices } from '@playwright/test'

// Every run gets a new local D1 database, so stock tests can be repeated without
// waiting for holds to lapse and without touching `pnpm dev` data.
// Tests read it from `E2E_D1_STATE`, which worker processes inherit.
process.env.E2E_D1_STATE ??= `.wrangler/e2e/${Date.now()}`
const state = process.env.E2E_D1_STATE

/** The built Worker with its own database. */
function worker(persistTo: string, port: number, options = '') {
  const url = `http://127.0.0.1:${port}`
  return {
    // The migration and the server must use the same `--persist-to`.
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
    // A second server to test the one minute hold option.
    worker(`${state}-1m`, 3101, '--var LOCAL_HOLD_ONE_MINUTE:1'),
  ],
})
