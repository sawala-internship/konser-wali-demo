// Menambah komponen shadcn/ui tanpa menimpa file yang sudah disesuaikan.
// Pakai: pnpm ui:add accordion checkbox
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const names = process.argv.slice(2)
if (names.length === 0 || names.some((name) => !/^[a-z-]+$/.test(name))) {
  console.error('Sebutkan nama komponennya. Contoh: pnpm ui:add accordion')
  process.exit(1)
}

function run(args, input) {
  const result = spawnSync('pnpm', args, {
    input,
    stdio: [input ? 'pipe' : 'ignore', 'inherit', 'inherit'],
    timeout: 120_000,
  })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

const folder = 'src/components/ui'
const before = new Map(
  readdirSync(folder).map((file) => [
    file,
    readFileSync(`${folder}/${file}`, 'utf8'),
  ]),
)

run(['dlx', 'shadcn@4.23.1', 'add', ...names, '--yes', '--overwrite'])

const added = []
for (const file of readdirSync(folder)) {
  const path = `${folder}/${file}`
  const original = before.get(file)
  if (original !== undefined) {
    writeFileSync(path, original)
    continue
  }
  const source = readFileSync(path, 'utf8')
  writeFileSync(path, source.replace(/from (['"])cn\1/g, "from '@/lib/utils'"))
  added.push(path)
}

const manifest = JSON.parse(readFileSync('package.json', 'utf8'))
if (manifest.dependencies.cn) run(['remove', 'cn'])
if (added.length > 0) run(['exec', 'prettier', '--write', ...added])
console.log(
  added.length > 0
    ? `Ditambahkan: ${added.join(', ')}`
    : 'Tidak ada yang ditambahkan. Komponennya sudah ada.',
)
