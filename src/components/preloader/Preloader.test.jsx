import { describe, test, expect, afterEach, vi } from 'vitest'
import { render, waitFor } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { StrictMode } from 'react'
import { ThemeContext } from '../../context/ThemeContext'
import '../../i18n/i18n'
import Preloader from './Preloader'

const renderPreloader = ({ strict = false } = {}) => {
  const tree = (
    <ThemeContext.Provider value={{ isDark: true, toggleTheme: () => {} }}>
      <Preloader />
    </ThemeContext.Provider>
  )
  return render(strict ? <StrictMode>{tree}</StrictMode> : tree)
}

afterEach(() => {
  document.body.style.overflow = ''
  vi.unstubAllGlobals()
})

describe('Preloader', () => {
  test('bloquea el scroll mientras tapa el contenido y lo libera al salir', async () => {
    expect(document.body.style.overflow).toBe('')
    renderPreloader()
    expect(document.body.style.overflow).toBe('hidden')
    await waitFor(() => expect(document.body.style.overflow).toBe(''), { timeout: 5000 })
  }, 15000)

  test('se retira del DOM al terminar la carga', async () => {
    renderPreloader()
    expect(document.querySelector('.preloader')).not.toBeNull()
    await waitFor(() => expect(document.querySelector('.preloader')).toBeNull(), { timeout: 5000 })
  }, 15000)

  test('libera el scroll tambien bajo StrictMode', async () => {
    renderPreloader({ strict: true })
    await waitFor(() => expect(document.body.style.overflow).toBe(''), { timeout: 5000 })
  }, 15000)

  test('se cierra por su techo aunque window.load nunca dispare', async () => {
    Object.defineProperty(document, 'readyState', { value: 'loading', configurable: true })
    renderPreloader()
    await waitFor(() => expect(document.querySelector('.preloader')).toBeNull(), { timeout: 5000 })
    Object.defineProperty(document, 'readyState', { value: 'complete', configurable: true })
  }, 15000)

})

describe('Preloader: diseno', () => {
  test('usa el lenguaje de ficha, no un grafico de barras decorativo', () => {
    renderPreloader()
    expect(document.querySelector('.preloader__rule')).not.toBeNull()
  })

  test('el progreso se anuncia a un lector de pantalla', () => {
    renderPreloader()
    const barra = document.querySelector('[role="progressbar"]')
    expect(barra).not.toBeNull()
    expect(barra.getAttribute('aria-valuemin')).toBe('0')
    expect(barra.getAttribute('aria-valuemax')).toBe('100')
  })

  test('toma los colores del tema, no los fija a mano', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/preloader/preloader.css', 'utf8')
    expect(css).not.toMatch(/#0A0E13|#D4A574|#FFFFFF/i)
    expect(css).toMatch(/var\(--bg\)/)
  })

  test('el porcentaje usa cifras de ancho fijo para no bailar', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/preloader/preloader.css', 'utf8')
    expect(css).toMatch(/font-variant-numeric:\s*tabular-nums/)
  })
})

describe('Preloader: las barras', () => {
  test('el grafico vuelve, pero decorativo para un lector de pantalla', () => {
    renderPreloader()
    const chart = document.querySelector('.preloader__chart')
    expect(chart).not.toBeNull()
    expect(chart.getAttribute('aria-hidden')).toBe('true')
    expect(chart.children).toHaveLength(5)
  })
})

describe('Preloader: el saludo', () => {
  test('saluda con las dos lineas, no solo una', async () => {
    renderPreloader()
    await waitFor(() => expect(document.querySelector('.preloader__welcome')).not.toBeNull(), { timeout: 3000 })
    expect(document.querySelector('.preloader__welcome-word').textContent).toMatch(/bienvenido|welcome/i)
    expect(document.querySelector('.preloader__welcome-who').textContent).toMatch(/usuario|user/i)
  }, 10000)
})

describe('el tamano del saludo', () => {
  const css = readFileSync('src/components/preloader/preloader.css', 'utf8')
  const reglaDe = (clase) =>
    css.match(new RegExp(`\\.${clase}\\s*\\{([^}]*)\\}`))?.[1] ?? ''

  test('el saludo usa el paso mayor de la escala', () => {
    expect(reglaDe('preloader__welcome-word')).toMatch(/font-size:\s*var\(--text-4xl\)/)
  })

  test('a quien va dirigido se lee sin esfuerzo, no en letra de pie de nota', () => {
    expect(reglaDe('preloader__welcome-who')).toMatch(/font-size:\s*var\(--text-(base|lg|xl)\)/)
  })
})
