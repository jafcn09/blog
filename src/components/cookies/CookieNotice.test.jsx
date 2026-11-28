import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '../../i18n/i18n'
import { readConsent, openPreferences } from './consent'
import CookieNotice from './CookieNotice'

beforeEach(() => {
  vi.restoreAllMocks()
  try { localStorage.clear() } catch { /* ventana privada */ }
})

const boton = (nombre) => screen.getByRole('button', { name: nombre })

describe('CookieNotice: el aviso', () => {
  test('aparece la primera vez con titulo, texto y dos botones', () => {
    render(<CookieNotice />)
    expect(document.querySelector('.cookies__title').textContent.trim()).not.toBe('')
    expect(document.querySelectorAll('.cookies__actions button')).toHaveLength(2)
  })

  test('explica que se guarda, no solo "usamos cookies"', () => {
    render(<CookieNotice />)
    expect(document.querySelector('.cookies__text').textContent.toLowerCase())
      .toMatch(/idioma|tema|language|theme/)
  })

  test('aceptar lo cierra y deja constancia', () => {
    render(<CookieNotice />)
    fireEvent.click(boton(/aceptar|accept/i))
    expect(document.querySelector('.cookies')).toBeNull()
    expect(readConsent()).toMatchObject({ essential: true })
  })

  test('no vuelve una vez decidido', () => {
    const { unmount } = render(<CookieNotice />)
    fireEvent.click(boton(/aceptar|accept/i))
    unmount()
    render(<CookieNotice />)
    expect(document.querySelector('.cookies')).toBeNull()
  })

  test('no bloquea la pagina: es un aviso, no un muro', () => {
    render(<CookieNotice />)
    expect(document.body.style.overflow).not.toBe('hidden')
  })
})

describe('CookieNotice: las preferencias', () => {
  test('Configurar abre el panel', () => {
    render(<CookieNotice />)
    expect(document.querySelector('.prefs')).toBeNull()
    fireEvent.click(boton(/configurar|customise|customize/i))
    expect(document.querySelector('.prefs')).not.toBeNull()
  })

  test('las esenciales no se pueden desactivar', () => {
    render(<CookieNotice />)
    fireEvent.click(boton(/configurar|customise|customize/i))
    const fila = document.querySelector('.prefs__row--essential')
    expect(fila.querySelector('input')).toBeNull()
    expect(fila.textContent.toLowerCase()).toMatch(/siempre|always/)
  })

  test('la analitica se puede activar y guardar', () => {
    render(<CookieNotice />)
    fireEvent.click(boton(/configurar|customise|customize/i))
    fireEvent.click(document.querySelector('.prefs__row--analytics input'))
    fireEvent.click(boton(/guardar|save/i))
    expect(readConsent()).toMatchObject({ analytics: true })
  })

  test('"solo esenciales" guarda la analitica desactivada', () => {
    render(<CookieNotice />)
    fireEvent.click(boton(/configurar|customise|customize/i))
    fireEvent.click(document.querySelector('.prefs__row--analytics input'))
    fireEvent.click(boton(/solo esenciales|essential only/i))
    expect(readConsent()).toMatchObject({ analytics: false })
  })

  test('dice la verdad: hoy no hay ninguna herramienta de medicion', () => {
    render(<CookieNotice />)
    fireEvent.click(boton(/configurar|customise|customize/i))
    expect(document.querySelector('.prefs__row--analytics').textContent.toLowerCase())
      .toMatch(/no us|not using|ninguna/)
  })

  test('es un dialogo con nombre, foco y Escape', () => {
    render(<CookieNotice />)
    fireEvent.click(boton(/configurar|customise|customize/i))
    const panel = document.querySelector('.prefs')
    expect(panel.getAttribute('role')).toBe('dialog')
    expect(panel.getAttribute('aria-modal')).toBe('true')
    expect(document.activeElement).toBe(panel)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(document.querySelector('.prefs')).toBeNull()
  })

  test('se puede reabrir desde fuera una vez decidido', () => {
    render(<CookieNotice />)
    fireEvent.click(boton(/aceptar|accept/i))
    expect(document.querySelector('.cookies')).toBeNull()
    fireEvent(window, new CustomEvent('cookies:open'))
    expect(document.querySelector('.prefs')).not.toBeNull()
  })

  test('arranca aunque localStorage lance', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new DOMException('no') })
    expect(() => render(<CookieNotice />)).not.toThrow()
  })

  test('guardar no revienta si localStorage lanza', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('no') })
    render(<CookieNotice />)
    expect(() => fireEvent.click(boton(/aceptar|accept/i))).not.toThrow()
    expect(document.querySelector('.cookies')).toBeNull()
  })
})
