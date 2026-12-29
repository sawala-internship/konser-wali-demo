import { execFileSync } from 'node:child_process'

/** Menjalankan SQL di database sementara milik run ini, bukan data `pnpm dev`. */
export function query(sql: string, suffix = ''): Record<string, unknown>[] {
  const state = process.env.E2E_D1_STATE
  if (!state) throw new Error('E2E_D1_STATE belum diisi playwright.config.ts.')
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
