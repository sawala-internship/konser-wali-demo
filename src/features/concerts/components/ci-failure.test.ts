import { describe, expect, it } from 'vitest'

import { getConcert } from '../data/concerts'

// DELIBERATE FAILURE to check that CI blocks a broken test. It runs only when
// CI is set, so the local pre-push hook still passes. Revert before merging.
describe('CI failure simulation', () => {
  it.runIf(process.env.CI)('fails on purpose (revert before merge)', () => {
    // Jakarta sells three categories, so expecting two is wrong.
    expect(getConcert('jakarta')!.categories).toHaveLength(2)
  })
})
