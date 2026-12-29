import base from './playwright.config'

/** Tes browser yang sama, dijalankan terhadap Worker hasil `pnpm build:vinext`. */
const config = {
  ...base,
  webServer: {
    command: 'pnpm start:vinext --ip 127.0.0.1 --port 3100',
    url: 'http://127.0.0.1:3100',
    reuseExistingServer: false,
    timeout: 60_000,
  },
}

export default config
