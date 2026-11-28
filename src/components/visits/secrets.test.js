import { describe, test, expect } from 'vitest'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// Un secreto en el bundle no se puede retirar: queda en el historial del sitio
// publicado y en la cache de quien ya lo descargo.
describe('secretos', () => {
  const env = existsSync('.env') ? readFileSync('.env', 'utf8') : ''
  const secreto = env.match(/^SUPABASE_SECRET_KEY=(.+)$/m)?.[1]?.trim()

  test('la clave secreta no lleva prefijo VITE_', () => {
    expect(env).not.toMatch(/^VITE_[A-Z_]*SECRET/m)
  })

  test('la clave secreta no aparece en el codigo fuente', () => {
    if (!secreto) return
    const archivos = (dir) =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? archivos(join(dir, e.name)) : [join(dir, e.name)]
      )
    for (const f of archivos('src')) {
      expect(readFileSync(f, 'utf8'), f).not.toContain(secreto)
    }
  })

  test('la clave secreta no aparece en el bundle compilado', () => {
    if (!secreto || !existsSync('dist/assets')) return
    for (const f of readdirSync('dist/assets')) {
      expect(readFileSync(join('dist/assets', f), 'utf8'), f).not.toContain(secreto)
    }
  })
})
