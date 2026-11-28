import { describe, test, expect } from 'vitest'
import fs from 'node:fs'

const css = fs.readFileSync('src/styles/tokens.css', 'utf8')

const parseTheme = (theme) => {
  const block = css.match(
    new RegExp(`:root\\[data-theme="${theme}"\\][^{]*\\{([^}]*)\\}`)
  )
  expect(block, `falta el bloque del tema ${theme}`).not.toBeNull()
  return Object.fromEntries(
    [...block[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]])
  )
}

const channel = (c) => {
  c /= 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const luminance = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const hue = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255)
  const max = Math.max(r, g, b)
  const delta = max - Math.min(r, g, b)
  if (delta === 0) return 0
  const h = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4
  return ((h * 60) + 360) % 360
}

// [token de primer plano, token de fondo, minimo]
const CHECKS = [
  ['text', 'bg', 4.5],
  ['text', 'surface', 4.5],
  ['text-secondary', 'bg', 4.5],
  ['text-secondary', 'surface', 4.5],
  ['text-muted', 'bg', 4.5],
  ['accent', 'bg', 4.5],
  ['accent', 'surface', 4.5],
  ['info', 'bg', 4.5],
  ['success', 'bg', 4.5],
  ['error', 'bg', 4.5],
  ['border-interactive', 'bg', 3],
  ['border-interactive', 'surface', 3],
  ['border-interactive', 'surface-raised', 3],
]

describe.each(['dark', 'light'])('paleta %s', (theme) => {
  const palette = parseTheme(theme)

  test.each(CHECKS)('%s sobre %s cumple %s:1', (fg, bg, min) => {
    expect(palette[fg], `falta --${fg}`).toBeDefined()
    expect(palette[bg], `falta --${bg}`).toBeDefined()
    expect(contrast(palette[fg], palette[bg])).toBeGreaterThanOrEqual(min)
  })

  test('el relleno del acento es legible con texto casi negro', () => {
    expect(contrast('#0B0D10', palette['accent-fill'])).toBeGreaterThanOrEqual(4.5)
  })

  test('el relleno del acento NO es legible en blanco, luego el texto debe ser oscuro', () => {
    expect(contrast('#FFFFFF', palette['accent-fill'])).toBeLessThan(4.5)
  })
})

describe('identidad del acento entre temas', () => {
  const dark = parseTheme('dark')
  const light = parseTheme('light')

  test('el relleno del acento es identico en ambos temas', () => {
    expect(dark['accent-fill']).toBe(light['accent-fill'])
  })

  test('el acento mantiene el mismo tono, con 5 grados de margen', () => {
    expect(Math.abs(hue(dark.accent) - hue(light.accent))).toBeLessThan(5)
  })
})
