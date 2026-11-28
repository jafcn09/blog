import { describe, test, expect, beforeEach, vi } from 'vitest'
import { render } from '@testing-library/react'
import { ThemeProvider } from './context/ThemeContext'
import './i18n/i18n'
import App from './App'

// jsdom no implementa canvas y LazyImage pinta un degradado en cada render para
// su placeholder. La Task 3 elimina ese codigo; este stub se va con el.
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    createLinearGradient: () => ({ addColorStop: () => {} }),
    fillRect: () => {},
  })
  vi.stubGlobal('matchMedia', (media) => ({
    matches: true,
    media,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }))
})

const renderApp = () => render(<ThemeProvider><App /></ThemeProvider>)

describe('App', () => {
  test('monta el arbol completo sin lanzar', () => {
    expect(() => renderApp()).not.toThrow()
  })

  test.each(['header', 'about', 'experience', 'portfolio', 'contact'])(
    'renderiza la seccion #%s',
    (id) => {
      renderApp()
      expect(document.getElementById(id)).not.toBeNull()
    }
  )

  test('renderiza las conferencias y el pie', () => {
    renderApp()
    expect(document.querySelector('.conferences')).not.toBeNull()
    expect(document.querySelector('footer')).not.toBeNull()
  })

  test('el contenido se monta detras del preloader, no despues', () => {
    renderApp()
    expect(document.querySelector('.preloader')).not.toBeNull()
    expect(document.getElementById('header')).not.toBeNull()
  })
})
