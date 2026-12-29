/** Binding yang diatur di `wrangler.jsonc`. Tambah di sini kalau ada binding baru. */
declare module 'cloudflare:workers' {
  import type { D1Database } from '@cloudflare/workers-types'

  export const env: {
    DB: D1Database
    /** Hanya diisi `pnpm start:hold-1m`. Jangan ditaruh di `wrangler.jsonc`. */
    LOCAL_HOLD_ONE_MINUTE?: string
  }
}
