import { describe, test, expect, beforeEach, vi } from 'vitest'
import { render } from '@testing-library/react'
import { ThemeProvider } from '../../context/ThemeContext'
import '../../i18n/i18n'
import TopBar, { SECTIONS } from './TopBar'

beforeEach(() => {
  vi.stubGlobal('matchMedia', (media) => ({
    matches: true, media,
    addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {},
  }))
  vi.stubGlobal('IntersectionObserver', class {
    constructor(cb) { this.cb = cb }
    observe() {} unobserve() {} disconnect() {}
  })
})

const renderBar = () => render(<ThemeProvider><TopBar /></ThemeProvider>)

describe('TopBar', () => {
  test('el nombre tiene por fin un sitio permanente', () => {
    renderBar()
    expect(document.querySelector('.topbar__name').textContent).toMatch(/Jhafet/i)
  })

  test('enlaza a todas las secciones de la pagina', () => {
    renderBar()
    const hrefs = [...document.querySelectorAll('.topbar__link')].map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(SECTIONS.map((s) => `#${s}`))
  })

  test('los enlaces llevan texto, no iconos que haya que adivinar', () => {
    renderBar()
    for (const link of document.querySelectorAll('.topbar__link')) {
      expect(link.textContent.trim().length).toBeGreaterThan(2)
      expect(link.querySelector('svg')).toBeNull()
    }
  })

  test('lleva los controles de tema e idioma', () => {
    renderBar()
    expect(document.querySelectorAll('.topbar__control-btn')).toHaveLength(2)
  })

  test('es una landmark de navegacion con nombre', () => {
    renderBar()
    const nav = document.querySelector('nav.topbar__nav')
    expect(nav).not.toBeNull()
    expect(nav.getAttribute('aria-label')).toBeTruthy()
  })

  test('el nombre lleva al principio de la pagina', () => {
    renderBar()
    expect(document.querySelector('.topbar__name').getAttribute('href')).toBe('#hero')
  })

  test('observa cada seccion presente para marcar la activa al scrollear', () => {
    for (const id of SECTIONS) {
      const node = document.createElement('section')
      node.id = id
      document.body.appendChild(node)
    }

    const observe = vi.fn()
    vi.stubGlobal('IntersectionObserver', class {
      constructor(cb) { this.cb = cb }
      observe = observe
      unobserve() {} disconnect() {}
    })

    renderBar()
    expect(observe).toHaveBeenCalledTimes(SECTIONS.length)

    for (const id of SECTIONS) document.getElementById(id)?.remove()
  })
})

describe('TopBar en movil', () => {
  test('la tira de enlaces avisa de que hay mas, no se corta a seco', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/topbar/topbar.css', 'utf8')
    const nav = css.match(/\.topbar__nav \{[^}]*\}/)?.[0] ?? ''
    expect(nav).toMatch(/mask-image|mask:/)
  })

  test('los controles no se encogen cuando los enlaces no caben', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/topbar/topbar.css', 'utf8')
    const controls = css.match(/\.topbar__controls \{[^}]*\}/)?.[0] ?? ''
    expect(controls).toMatch(/flex:\s*none/)
  })
})
