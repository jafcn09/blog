import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '../../i18n/i18n'
import CopyEmail from './CopyEmail'

const EMAIL = 'jafetcanepa@outlook.es'

beforeEach(() => { vi.unstubAllGlobals() })

describe('CopyEmail', () => {
  test('muestra la direccion, no solo un boton', () => {
    render(<CopyEmail address={EMAIL} />)
    expect(document.body.textContent).toContain(EMAIL)
  })

  test('copia al portapapeles al pulsar', async () => {
    const writeText = vi.fn().mockResolvedValue()
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    render(<CopyEmail address={EMAIL} />)
    fireEvent.click(screen.getByRole('button'))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(EMAIL))
  })

  test('confirma que se copio', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockResolvedValue() } })
    render(<CopyEmail address={EMAIL} />)
    fireEvent.click(screen.getByRole('button'))
    await waitFor(() => expect(document.querySelector('.copy-email__state').textContent).toMatch(/copiad|copied/i))
  })

  test('si el portapapeles falla no se queda callado', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('no')) } })
    render(<CopyEmail address={EMAIL} />)
    fireEvent.click(screen.getByRole('button'))
    await waitFor(() => expect(document.querySelector('.copy-email__state').textContent.trim()).not.toBe(''))
  })

  test('sin API de portapapeles sigue siendo un enlace util', () => {
    vi.stubGlobal('navigator', {})
    render(<CopyEmail address={EMAIL} />)
    expect(document.querySelector('a[href^="mailto:"]')).not.toBeNull()
  })

  test('la confirmacion se anuncia a un lector de pantalla', () => {
    render(<CopyEmail address={EMAIL} />)
    expect(document.querySelector('.copy-email__state').getAttribute('aria-live')).toBe('polite')
  })
})
