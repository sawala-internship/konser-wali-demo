# Plan: order backend

Tasks 0 to 3 of the backend handoff, approved on 29 December 2026. See the historical handoff in `docs/HANDOFF-BACKEND.md`.

| Task | Content                                                     | Status |
| ---- | ----------------------------------------------------------- | ------ |
| 0    | One Worker through vinext, Cloudflare configuration, and CI | Done   |
| 1    | Local D1 database, migration, types, and scripts            | Done   |
| 2    | `POST /api/orders` with API tests                           | Done   |
| 3    | "Lanjut Bayar" calls the API, including the sold out state  | Done   |

## Additions beyond the handoff

- Browser tests use a new local D1 database on every run, so they repeat without waiting.
- `pnpm start:hold-1m` holds tickets for 1 minute for local testing. The normal hold stays 15 minutes.

## Limits

- Local database only. No `--remote`, `wrangler deploy`, or `wrangler d1 create`.
- The buyer's email, WhatsApp number, and birth date are never sent to the server.

## Migration file name

The migration was first applied locally as `0001_pesanan.sql` and is now `0001_orders.sql`. Wrangler tracks migrations by file name, so existing local databases run it once more. Its statements skip tables and stock rows that already exist. The old row in `d1_migrations` stays as history.

## Review corrections

- If the tab cannot save an accepted order, a retry saves that order instead of sending a new one. It is kept in memory by city and tickets until it is saved or its hold lapses.
- Not covered: a reload forgets the unsaved order, and a lost server reply can still lead to a second hold. Both need an idempotency key on the API.
- Touched tests and browser specs use English names.
