/** Bindings configured in `wrangler.jsonc`. Add new bindings here. */
declare module 'cloudflare:workers' {
  import type { D1Database } from '@cloudflare/workers-types'

  export const env: {
    DB: D1Database
    /** Set only by `pnpm start:hold-1m`. Never put it in `wrangler.jsonc`. */
    LOCAL_HOLD_ONE_MINUTE?: string
  }
}
