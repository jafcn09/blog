import { describe, test, expect } from 'vitest'
import fs from 'node:fs'

const css = fs.readFileSync('src/styles/typography.css', 'utf8')
const html = fs.readFileSync('index.html', 'utf8')
const indexCss = fs.readFileSync('src/index.css', 'utf8')

const STEPS = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl']

describe('tipografia', () => {
  test.each(STEPS)('define el paso --text-%s', (step) => {
    expect(css).toMatch(new RegExp(`--text-${step}\\s*:`))
  })

  test('define exactamente ocho pasos de escala', () => {
    expect([...css.matchAll(/--text-[\w]+\s*:/g)]).toHaveLength(STEPS.length)
  })

  test('los tres pasos mayores son fluidos', () => {
    for (const step of ['2xl', '3xl', '4xl'])
      expect(css).toMatch(new RegExp(`--text-${step}\\s*:\\s*clamp\\(`))
  })

  test('no declara el peso 700 en ninguna parte', () => {
    expect(css).not.toMatch(/font-weight:\s*(700|bold)/)
    expect(css).not.toMatch(/--weight-[\w]+\s*:\s*700/)
  })

  test('el display lleva tracking negativo y se aplica', () => {
    expect(css).toMatch(/--tracking-hero:\s*-0\.035em/)
    expect(css).toMatch(/--tracking-display:\s*-0\.02em/)
    expect(css).toMatch(/letter-spacing:\s*var\(--tracking-(hero|display)\)/)
  })

  test('no quedan rastros de Poppins ni Merriweather', () => {
    expect(css + html + indexCss).not.toMatch(/Poppins|Merriweather/)
  })

  test('las fuentes se piden desde index.html con preconnect, no por @import de CSS', () => {
    expect(html).toMatch(/rel="preconnect"[^>]*fonts\.gstatic\.com/)
    expect(html).toMatch(/Instrument\+Sans/)
    expect(html).toMatch(/JetBrains\+Mono/)
    expect(css + indexCss).not.toMatch(/@import\s+url\(/)
  })
})
