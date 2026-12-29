import { execFileSync } from 'node:child_process'

/** Runs SQL on this run's temporary database, not on `pnpm dev` data. */
export function query(sql: string, suffix = ''): Record<string, unknown>[] {
  const state = process.env.E2E_D1_STATE
  if (!state)
    throw new Error('E2E_D1_STATE is not set by playwright.config.ts.')
  const output = execFileSync(
    'pnpm',
    [
      ...[
        'exec',
        'wrangler',
        'd1',
        'execute',
        'konser-wali-demo-db',
        '--local',
      ],
      ...['--persist-to', state + suffix, '--json', '--command', sql],
    ],
    { encoding: 'utf8' },
  )
  return JSON.parse(output)[0].results
}
