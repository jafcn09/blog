import { describe, test, expect, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ThemeProvider } from './context/ThemeContext'
import i18n from './i18n/i18n'
import App from './App'

const renderApp = () => render(<ThemeProvider><App /></ThemeProvider>)

describe('App', () => {
  test('monta el arbol completo sin lanzar', () => {
    expect(() => renderApp()).not.toThrow()
  })

  test.each(['hero', 'work', 'stack', 'credentials', 'archive', 'contact'])(
    'renderiza la seccion #%s',
    (id) => {
      renderApp()
      expect(document.getElementById(id)).not.toBeNull()
    }
  )

  test('las secciones salen en el orden del spec', () => {
    renderApp()
    const ids = [...document.querySelectorAll('[id]')]
      .map((n) => n.id)
      .filter((id) => ['hero', 'work', 'stack', 'credentials', 'archive', 'contact'].includes(id))
    expect(ids).toEqual(['hero', 'work', 'stack', 'credentials', 'archive', 'contact'])
  })

  test('el contenido se monta detras del preloader, no despues', () => {
    renderApp()
    expect(document.querySelector('.preloader')).not.toBeNull()
    expect(document.getElementById('hero')).not.toBeNull()
  })

  test.each([
    [false, 'smooth'],
    [true, 'instant'],
  ])('vuelve al inicio respetando la preferencia de movimiento reducido (%s)', (reducedMotion, behavior) => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }))

    try {
      renderApp()
      const button = screen.getByRole('button', { name: i18n.t('nav.backToTop') })
      expect(button.closest('footer')).toBeNull()
      fireEvent.click(button)
      expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior })
    } finally {
      scrollTo.mockRestore()
      vi.unstubAllGlobals()
    }
  })

  test('sincroniza <html lang> con el idioma activo', async () => {
    await i18n.changeLanguage('en')
    renderApp()
    await waitFor(() => expect(document.documentElement.lang).toBe('en'))
    await i18n.changeLanguage('es')
    await waitFor(() => expect(document.documentElement.lang).toBe('es'))
  })
})
