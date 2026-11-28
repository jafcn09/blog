import { describe, test, expect, vi } from 'vitest'
import { act, render, fireEvent, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { ThemeProvider } from '../../context/ThemeContext'
import '../../i18n/i18n'
import TopBar, { SECTIONS } from './TopBar'

const renderBar = () => render(<ThemeProvider><TopBar /></ThemeProvider>)

describe('TopBar', () => {
  test('la barra sigue el desplazamiento y los cambios de altura de la página', () => {
    const scroller = document.scrollingElement ?? document.documentElement
    const height = vi.spyOn(scroller, 'scrollHeight', 'get').mockReturnValue(1500)
    const viewport = vi.spyOn(scroller, 'clientHeight', 'get').mockReturnValue(500)
    let onResize

    vi.stubGlobal('ResizeObserver', class {
      constructor(callback) { onResize = callback }
      observe() {}
      disconnect() {}
    })
    vi.useFakeTimers()

    try {
      renderBar()
      const bar = screen.getByRole('progressbar')
      expect(bar).toHaveAttribute('aria-valuenow', '0')

      scroller.scrollTop = 500
      fireEvent.scroll(window)
      act(() => vi.advanceTimersToNextFrame())
      expect(bar).toHaveAttribute('aria-valuenow', '50')
      expect(bar.firstElementChild.style.transform).toBe('scaleX(0.5)')

      height.mockReturnValue(1000)
      onResize()
      act(() => vi.advanceTimersToNextFrame())
      expect(bar).toHaveAttribute('aria-valuenow', '100')

      scroller.scrollTop = 0
      fireEvent.scroll(window)
      act(() => vi.advanceTimersToNextFrame())
      expect(bar).toHaveAttribute('aria-valuenow', '0')
    } finally {
      scroller.scrollTop = 0
      height.mockRestore()
      viewport.mockRestore()
      vi.useRealTimers()
      vi.unstubAllGlobals()
    }
  })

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
  test('los controles no se encogen cuando los enlaces no caben', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/topbar/topbar.css', 'utf8')
    const controls = css.match(/\.topbar__controls \{[^}]*\}/)?.[0] ?? ''
    expect(controls).toMatch(/flex:\s*none/)
  })
})

describe('TopBar: navegacion en movil', () => {
  test('en movil hay un boton de menu en lugar de enlaces apretados', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/topbar/topbar.css', 'utf8')
    expect(css).toMatch(/\.topbar__nav,\s*\.topbar__controls \{ display: none; \}/)
    expect(css).toMatch(/@media \(min-width: 880px\)[^}]*\{[\s\S]*?\.topbar__burger \{ display: none; \}/)
  })

  test('el boton de menu declara si esta abierto', () => {
    renderBar()
    const boton = document.querySelector('.topbar__burger')
    expect(boton).not.toBeNull()
    expect(boton.getAttribute('aria-expanded')).toBe('false')
  })

  test('pulsarlo abre el menu a pantalla completa', () => {
    renderBar()
    expect(document.querySelector('.menu')).toBeNull()
    fireEvent.click(document.querySelector('.topbar__burger'))
    expect(document.querySelector('.menu')).not.toBeNull()
  })
})

describe('TopBar: el menu no puede quedar atrapado', () => {
  test('el menu se monta fuera de la barra, que tiene backdrop-filter', () => {
    renderBar()
    fireEvent.click(document.querySelector('.topbar__burger'))
    const menu = document.querySelector('.menu')

    expect(menu.closest('.topbar')).toBeNull()
  })
})

describe('las etiquetas del header responden al raton', () => {
  const css = readFileSync('src/components/topbar/topbar.css', 'utf8')
  const reglaDe = (selector) =>
    css.match(new RegExp(`${selector.replace(/[.:]/g, '\\$&')}\\s*[,{][^}]*\\}`))?.[0] ?? ''

  test('el puntero avisa de que se puede pulsar', () => {
    expect(reglaDe('.topbar__link')).toMatch(/cursor:\s*pointer/)
  })

  test('al pasar por encima cambian al color de acento', () => {
    expect(reglaDe('.topbar__link:hover')).toMatch(/color:\s*var\(--accent\)/)
  })

  test('quien navega con el teclado ve lo mismo', () => {
    expect(css).toMatch(/\.topbar__link:focus-visible/)
  })
})
