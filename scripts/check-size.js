import { gzipSync } from 'node:zlib'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const BUDGET = { js: 200 * 1024, css: 25 * 1024 }
const dir = 'dist/assets'

const total = (ext) =>
  readdirSync(dir)
    .filter((f) => f.endsWith(ext))
    .reduce((sum, f) => sum + gzipSync(readFileSync(join(dir, f))).length, 0)

let failed = false
for (const [ext, budget] of Object.entries(BUDGET)) {
  const size = total(`.${ext}`)
  const kb = (n) => (n / 1024).toFixed(2) + ' kB'
  const over = size > budget
  failed = failed || over
  console.log(`${over ? 'EXCEDE' : 'OK    '} ${ext}: ${kb(size)} / ${kb(budget)}`)
}

if (failed) {
  console.error('\nPresupuesto de tamano excedido. Ver el spec, seccion 16.')
  process.exit(1)
}
