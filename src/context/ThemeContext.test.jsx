import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ThemeProvider, useTheme } from './ThemeContext'

const Probe = () => {
  const { isDark, toggleTheme } = useTheme()
  return (
    <button data-testid="tema" onClick={toggleTheme}>
      {isDark ? 'dark' : 'light'}
    </button>
  )
}

const renderCon = (tema) => {
  if (tema) document.documentElement.setAttribute('data-theme', tema)
  else document.documentElement.removeAttribute('data-theme')
  return render(<ThemeProvider><Probe /></ThemeProvider>)
}

beforeEach(() => {
  sessionStorage.clear()
  localStorage.clear()
})

describe('ThemeProvider', () => {
  test('arranca con el tema que index.html ya dejo puesto', () => {
    renderCon('light')
    expect(screen.getByTestId('tema')).toHaveTextContent('light')
  })

  test('sin nada puesto cae en oscuro, que es el tema base del CSS', () => {
    renderCon(null)
    expect(screen.getByTestId('tema')).toHaveTextContent('dark')
  })

  test('lo que elige el visitante gana sobre lo que haya puesto', () => {
    sessionStorage.setItem('theme', 'light')
    renderCon('dark')
    expect(screen.getByTestId('tema')).toHaveTextContent('light')
  })

  test('al cambiarlo lo escribe en el documento', () => {
    renderCon('dark')
    fireEvent.click(screen.getByTestId('tema'))
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })

  test('la eleccion dura la visita, no mas', () => {
    renderCon('dark')
    fireEvent.click(screen.getByTestId('tema'))
    expect(sessionStorage.getItem('theme')).toBe('light')
    expect(localStorage.getItem('theme')).toBeNull()
  })

  test('arranca aunque el almacenamiento lance al leer', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('bloqueado')
    })
    renderCon('dark')
    expect(screen.getByTestId('tema')).toHaveTextContent('dark')
  })

  test('se puede cambiar el tema aunque el almacenamiento lance al escribir', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cuota excedida')
    })
    renderCon('light')
    fireEvent.click(screen.getByTestId('tema'))
    expect(screen.getByTestId('tema')).toHaveTextContent('dark')
  })
})
