// @vitest-environment node
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'

import type { D1Database } from '@cloudflare/workers-types'
import { beforeEach, describe, expect, it } from 'vitest'

import { recordPayment, releaseStatements } from './order-db'

/** Batas tahan contoh. Jamnya diatur tes, jadi tidak ada yang menunggu. */
const DEADLINE = 1_000_000
const STOCK = 20

let sqlite: DatabaseSync
let db: D1Database

/** Pengganti D1 seperlunya: `batch()` adalah satu transaksi. */
function fakeD1(source: DatabaseSync) {
  const statement = (sql: string, values: (string | number)[] = []) => ({
    bind: (...next: (string | number)[]) => statement(sql, next),
    run: () => ({ results: source.prepare(sql).all(...values) }),
  })
  return {
    prepare: (sql: string) => statement(sql),
    async batch(statements: ReturnType<typeof statement>[]) {
      source.exec('BEGIN')
      const results = statements.map((item) => item.run())
      source.exec('COMMIT')
      return results
    },
  } as unknown as D1Database
}

/** Dua tiket Tribun VIP Jakarta yang sedang ditahan sampai `DEADLINE`. */
beforeEach(() => {
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec(readFileSync('migrations/0001_pesanan.sql', 'utf8'))
  sqlite.exec(`
    INSERT INTO orders (id, total, hold_until, created_at)
      VALUES ('WALI-A', 715000, ${DEADLINE}, ${DEADLINE - 900_000});
    INSERT INTO order_items VALUES ('WALI-A', 'jakarta', 'tribun-vip', 2);
    UPDATE ticket_stock SET remaining = remaining - 2
      WHERE concert = 'jakarta' AND category = 'tribun-vip';
  `)
  db = fakeD1(sqlite)
})

const stock = () =>
  sqlite
    .prepare(
      `SELECT remaining FROM ticket_stock WHERE concert = 'jakarta' AND category = 'tribun-vip'`,
    )
    .get()?.remaining
const status = () =>
  sqlite.prepare(`SELECT status FROM orders WHERE id = 'WALI-A'`).get()?.status
const release = (now: number) => db.batch(releaseStatements(db, now))
const pay = (now: number) => recordPayment(db, 'WALI-A', now)

describe('batas waktu tahan', () => {
  it('sebelum batas: stok tetap ditahan dan bayar diterima', async () => {
    await release(DEADLINE - 1)
    expect([status(), stock()]).toEqual(['waiting', STOCK - 2])

    expect(await pay(DEADLINE - 1)).toEqual({ id: 'WALI-A', status: 'paid' })
    expect([status(), stock()]).toEqual(['paid', STOCK - 2])
  })

  it.each([
    ['tepat di batas', DEADLINE],
    ['sesudah batas', DEADLINE + 1],
  ])('%s: bayar ditolak dan stok kembali', async (_, now) => {
    expect(await pay(now)).toEqual({ code: 'ORDER_EXPIRED' })
    expect([status(), stock()]).toEqual(['expired', STOCK])
  })

  it('pembersihan berulang mengembalikan stok satu kali', async () => {
    await Promise.all([release(DEADLINE), release(DEADLINE), pay(DEADLINE)])
    await release(DEADLINE + 60_000)
    expect([status(), stock()]).toEqual(['expired', STOCK])
  })

  it('pesanan lunas: bayar bisa diulang dan stoknya tidak dilepas', async () => {
    await pay(DEADLINE - 1)
    expect(await pay(DEADLINE + 60_000)).toEqual({
      id: 'WALI-A',
      status: 'paid',
    })
    await release(DEADLINE + 120_000)
    expect([status(), stock()]).toEqual(['paid', STOCK - 2])
  })

  it('menolak kode pesanan yang tidak ada', async () => {
    expect(await recordPayment(db, 'WALI-X', 0)).toEqual({
      code: 'ORDER_NOT_FOUND',
    })
  })
})
