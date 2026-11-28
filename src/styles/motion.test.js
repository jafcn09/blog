import { describe, test, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const cssFiles = (dir) =>
  readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) return cssFiles(full)
    return full.endsWith('.css') ? [full] : []
  })

const seconds = (value) =>
  value.endsWith('ms') ? parseFloat(value) : parseFloat(value) * 1000

// El presupuesto de 400ms del spec aplica a lo que hace esperar a alguien:
// entradas y cambios de estado. Un bucle ambiental infinito no hace esperar a
// nadie, asi que se mide aparte.
const declarations = (css) =>
  [...css.matchAll(/^\s*(animation|transition)(-duration)?:\s*([^;]+);/gm)].map((m) => ({
    prop: m[1],
    value: m[3],
    infinite: /\binfinite\b/.test(m[3]),
    durations: [...m[3].matchAll(/(\d*\.?\d+m?s)/g)].map((d) => seconds(d[1])),
  }))

describe('presupuesto de movimiento', () => {
  const files = cssFiles('src')

  test('ninguna entrada o transicion pasa de 400ms', () => {
    const offenders = files.flatMap((file) =>
      declarations(readFileSync(file, 'utf8'))
        .filter((d) => !d.infinite && Math.max(0, ...d.durations) > 400)
        .map((d) => `${file}: ${d.prop}: ${d.value.trim()}`)
    )

    expect(offenders, 'el spec limita entradas y transiciones a 400ms').toEqual([])
  })

  test('todo archivo con animacion declara su salida para prefers-reduced-motion', () => {
    const offenders = files
      .filter((file) => {
        const css = readFileSync(file, 'utf8')
        return /@keyframes/.test(css) && !/prefers-reduced-motion/.test(css)
      })

    expect(offenders, 'anadir un bloque prefers-reduced-motion').toEqual([])
  })
})
