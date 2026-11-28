import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ThemeProvider } from '../../context/ThemeContext'
import '../../i18n/i18n'
import MobileMenu from './MobileMenu'

const SECTIONS = ['work', 'stack', 'credentials', 'archive', 'contact']

beforeEach(() => {
  document.body.style.overflow = ''
  vi.stubGlobal('matchMedia', (media) => ({
    matches: true, media,
    addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {},
  }))
})

const abrir = (props = {}) =>
  render(
    <ThemeProvider>
      <MobileMenu sections={SECTIONS} onClose={() => {}} {...props} />
    </ThemeProvider>
  )

describe('MobileMenu', () => {
  test('lista todas las secciones, sin recortar ninguna', () => {
    abrir()
    expect(document.querySelectorAll('.menu__link')).toHaveLength(SECTIONS.length)
  })

  test('los enlaces caben enteros porque van uno por linea', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/topbar/topbar.css', 'utf8')
    expect(css).toMatch(/\.menu__list \{[^}]*flex-direction:\s*column/)
  })

  test('es un dialogo con nombre y recibe el foco', () => {
    abrir()
    const panel = document.querySelector('.menu')
    expect(panel.getAttribute('role')).toBe('dialog')
    expect(panel.getAttribute('aria-modal')).toBe('true')
    expect(document.activeElement).toBe(panel)
  })

  test('Escape lo cierra', () => {
    const onClose = vi.fn()
    abrir({ onClose })
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('pulsar una seccion cierra el menu, no deja la capa encima', () => {
    const onClose = vi.fn()
    abrir({ onClose })
    fireEvent.click(document.querySelectorAll('.menu__link')[1])
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('bloquea el scroll del fondo mientras esta abierto', () => {
    const { unmount } = abrir()
    expect(document.body.style.overflow).toBe('hidden')
    unmount()
    expect(document.body.style.overflow).toBe('')
  })

  test('lleva los controles de tema e idioma', () => {
    abrir()
    expect(document.querySelectorAll('.menu__control-btn')).toHaveLength(2)
  })

  test('el boton de cerrar tiene nombre accesible', () => {
    abrir()
    expect(screen.getByRole('button', { name: /cerrar|close/i })).toBeInTheDocument()
  })
})
