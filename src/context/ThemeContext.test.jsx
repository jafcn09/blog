import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ThemeProvider, useTheme } from './ThemeContext'

const Probe = () => {
  const { isDark } = useTheme()
  return <span data-testid="tema">{isDark ? 'dark' : 'light'}</span>
}

const stubMatchMedia = (matches) =>
  vi.stubGlobal('matchMedia', (media) => ({
    matches, media,
    addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {},
  }))

beforeEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('ThemeProvider', () => {
  test('arranca aunque localStorage lance al leer', () => {
    stubMatchMedia(true)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('bloqueado')
    })
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(screen.getByTestId('tema')).toBeInTheDocument()
  })

  test('arranca aunque localStorage lance al escribir', () => {
    stubMatchMedia(false)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cuota excedida')
    })
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(screen.getByTestId('tema')).toHaveTextContent('light')
  })

  test('arranca aunque matchMedia no exista', () => {
    vi.stubGlobal('matchMedia', undefined)
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(screen.getByTestId('tema')).toBeInTheDocument()
  })

  test('escribe data-theme en el documento', () => {
    stubMatchMedia(true)
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })
})
