import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '../../i18n/i18n'
import CookieNotice from './CookieNotice'

beforeEach(() => {
  vi.restoreAllMocks()
  try { localStorage.clear() } catch { /* ventana privada */ }
})

describe('CookieNotice', () => {
  test('aparece la primera vez', () => {
    render(<CookieNotice />)
    expect(document.querySelector('.cookies')).not.toBeNull()
  })

  test('al aceptar desaparece y no vuelve', () => {
    const { unmount } = render(<CookieNotice />)
    fireEvent.click(screen.getByRole('button', { name: /entendido|got it/i }))
    expect(document.querySelector('.cookies')).toBeNull()
    unmount()
    render(<CookieNotice />)
    expect(document.querySelector('.cookies')).toBeNull()
  })

  test('arranca aunque localStorage lance', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new DOMException('no') })
    expect(() => render(<CookieNotice />)).not.toThrow()
  })

  test('no revienta si localStorage lanza al guardar', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('no') })
    render(<CookieNotice />)
    expect(() => fireEvent.click(screen.getByRole('button', { name: /entendido|got it/i }))).not.toThrow()
    expect(document.querySelector('.cookies')).toBeNull()
  })

  test('dice para que se usa el almacenamiento, no solo "usamos cookies"', () => {
    render(<CookieNotice />)
    const texto = document.querySelector('.cookies').textContent.toLowerCase()
    expect(texto).toMatch(/tema|idioma|theme|language/)
  })

  test('no afirma que haya seguimiento donde no lo hay', () => {
    render(<CookieNotice />)
    const texto = document.querySelector('.cookies').textContent.toLowerCase()
    expect(texto).toMatch(/no.*(rastre|segui|track)/)
  })

  test('se anuncia sin robar el foco ni bloquear la pagina', () => {
    render(<CookieNotice />)
    const aviso = document.querySelector('.cookies')
    expect(aviso.getAttribute('role')).toBe('region')
    expect(document.body.style.overflow).not.toBe('hidden')
  })
})
