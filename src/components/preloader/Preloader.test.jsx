import { describe, test, expect, afterEach, vi } from 'vitest'
import { render, waitFor } from '@testing-library/react'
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

  test('completa su ciclo con prefers-reduced-motion activo', async () => {
    vi.stubGlobal('matchMedia', (q) => ({
      matches: q.includes('prefers-reduced-motion'),
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    }))
    renderPreloader()
    await waitFor(() => expect(document.body.style.overflow).toBe(''), { timeout: 5000 })
  }, 15000)
})
