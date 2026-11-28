import { describe, test, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const cssFiles = (dir) =>
  readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) return cssFiles(full)
    return full.endsWith('.css') ? [full] : []
  })

describe('tokens heredados', () => {
  test('ningun archivo CSS usa un token --color-*', () => {
    const offenders = cssFiles('src')
      .map((file) => [file, [...readFileSync(file, 'utf8').matchAll(/--color-[\w-]+/g)].map((m) => m[0])])
      .filter(([, hits]) => hits.length > 0)
      .map(([file, hits]) => `${file}: ${[...new Set(hits)].join(', ')}`)

    expect(offenders, 'migrar a los tokens del sistema nuevo').toEqual([])
  })

  test('cada token usado esta definido en src/styles', () => {
    // Los tokens viven repartidos entre tokens.css, typography.css y layout.css:
    // el sistema es los tres juntos, no solo el primero.
    const defined = new Set(
      cssFiles('src/styles').flatMap((f) =>
        [...readFileSync(f, 'utf8').matchAll(/^\s*(--[\w-]+)\s*:/gm)].map((m) => m[1])
      )
    )

    const used = new Set(
      cssFiles('src').flatMap((f) =>
        [...readFileSync(f, 'utf8').matchAll(/var\((--[\w-]+)/g)].map((m) => m[1])
      )
    )

    expect([...used].filter((t) => !defined.has(t)), 'tokens usados que nadie define').toEqual([])
  })
})
