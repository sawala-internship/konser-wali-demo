# Plan: server deadline and payment recording

Follows `PLAN-order-backend.md`. Approved on 29 December 2026: the hold deadline and the payment recording part of Task 4. Tasks 5 and 6 are not included.

## Changes

1. `POST /api/orders` returns `expiresAt`, equal to `hold_until` in D1. The browser uses that deadline, so a reload does not restart the countdown.
2. `POST /api/orders/{id}/pay` records a simulated payment. No real money and no buyer data.
3. Payment is accepted only before the deadline. At the deadline or later it is rejected.
4. Retrying payment of a paid order still succeeds. Stock of a paid order is never released.
5. Stock of lapsed orders is returned once, when an order is created or paid. There is no cron.

## Approach

- Time dependent SQL lives in `src/server/order-db.ts` and takes the clock as an argument.
- Releasing stock, marking paid, and reading the status run in one `batch()`.
- Deadline tests use Node's built in SQLite with the real migration and a controlled clock. Browser tests use a temporary D1.

## Status

Done.
