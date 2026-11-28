import { describe, test, expect, beforeEach, vi } from 'vitest'
import { render, waitFor } from '@testing-library/react'
import { ThemeProvider } from './context/ThemeContext'
import i18n from './i18n/i18n'
import App from './App'

beforeEach(() => {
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

  test('sincroniza <html lang> con el idioma activo', async () => {
    await i18n.changeLanguage('en')
    renderApp()
    await waitFor(() => expect(document.documentElement.lang).toBe('en'))
    await i18n.changeLanguage('es')
    await waitFor(() => expect(document.documentElement.lang).toBe('es'))
  })
})
