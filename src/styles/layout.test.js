import { describe, test, expect } from 'vitest'
import fs from 'node:fs'

const css = fs.readFileSync('src/styles/layout.css', 'utf8')
const indexCss = fs.readFileSync('src/index.css', 'utf8')
const SPACES = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128]

describe('layout', () => {
  test('el contenedor se limita por max-width, no por porcentaje del viewport', () => {
    expect(css).toMatch(/--content-max:\s*72rem/)
    expect(css).toMatch(/max-width:\s*var\(--content-max\)/)
    expect(css + indexCss).not.toMatch(/--container-width/)
    // 100% es legitimo; lo prohibido es fijar el contenedor a una fraccion del viewport
    expect(css + indexCss).not.toMatch(/width:\s*(?!100%)\d+%/)
  })

  test('el margen lateral y el vertical son fluidos', () => {
    expect(css).toMatch(/--gutter:\s*clamp\(/)
    expect(css).toMatch(/--section-y:\s*clamp\(/)
  })

  test.each(SPACES)('la escala de espaciado incluye %ipx', (px) => {
    expect(css).toMatch(new RegExp(`--space-\\d+:\\s*${px / 16}rem`))
  })

  test('la escala de espaciado tiene exactamente diez pasos', () => {
    expect([...css.matchAll(/--space-\d+\s*:/g)]).toHaveLength(SPACES.length)
  })

  test('los breakpoints son min-width, no max-width', () => {
    const queries = [...css.matchAll(/@media[^{]*/g)].map((m) => m[0])
    expect(queries.length).toBeGreaterThan(0)
    for (const q of queries) expect(q).not.toMatch(/max-width/)
  })

  test('impide el scroll horizontal a cualquier anchura', () => {
    expect(css).toMatch(/overflow-x:\s*hidden/)
    expect(css).toMatch(/max-width:\s*100%/)
  })

  test('el gutter minimo cabe en un viewport de 320px', () => {
    const [, min] = css.match(/--gutter:\s*clamp\(([^,]+),/)
    expect(parseFloat(min)).toBeLessThanOrEqual(1)
  })

  test('define un anillo de foco visible y no anula outline sin sustituto', () => {
    expect(css).toMatch(/:focus-visible/)
    expect(css).toMatch(/outline:\s*2px solid var\(--accent\)/)
    expect(css).toMatch(/outline-offset/)
    // outline: none solo se admite acompanado de :focus-visible en el mismo archivo
    const suppressions = [...css.matchAll(/outline:\s*(none|0)/g)]
    expect(suppressions.length, 'outline suprimido sin sustituto').toBe(0)
  })
})

describe('secciones anidadas', () => {
  test('una section dentro de otra no hereda el ritmo vertical de pagina', () => {
    // .project-panel__field es un <section>: sin esto recibia clamp(4rem, 10vw, 8rem)
    // de padding y abria huecos de 200px dentro del panel.
    expect(css).toMatch(/section\s+section\s*\{[^}]*padding-block:\s*0/)
  })
})

describe('botones', () => {
  test('el boton es flex con separacion, para que el icono no se pegue al texto', () => {
    const btn = css.match(/\n\.btn \{[^}]*\}/)?.[0] ?? ''
    expect(btn).toMatch(/display:\s*inline-flex/)
    expect(btn).toMatch(/gap:\s*var\(--space-/)
    expect(btn).toMatch(/align-items:\s*center/)
  })

  test('usa los tokens del sistema, no valores sueltos', () => {
    const btn = css.match(/\n\.btn \{[^}]*\}/)?.[0] ?? ''
    expect(btn).toMatch(/padding:\s*var\(--space-/)
    expect(btn).toMatch(/font-size:\s*var\(--text-/)
  })
})
