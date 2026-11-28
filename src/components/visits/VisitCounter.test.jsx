import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, waitFor } from '@testing-library/react'
import i18n from '../../i18n/i18n'
import VisitCounter from './VisitCounter'

const responde = (value) =>
  vi.fn().mockResolvedValue({ ok: true, json: async () => ({ value }) })

beforeEach(async () => {
  vi.restoreAllMocks()
  try { sessionStorage.clear(); localStorage.clear() } catch { /* privada */ }
  await i18n.changeLanguage('es')
})

describe('VisitCounter', () => {
  test('no pinta nada hasta tener una cifra de verdad', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    render(<VisitCounter />)
    expect(document.querySelector('.visits')).toBeNull()
  })

  test('muestra la cifra que devuelve el servidor', async () => {
    vi.stubGlobal('fetch', responde(506735))
    render(<VisitCounter />)
    await waitFor(() => expect(document.querySelector('.visits')).not.toBeNull())
    expect(document.querySelector('.visits__count').textContent).toMatch(/506.735|506,735/)
  })

  test('cuenta una vez por sesion, no una por render', async () => {
    const fetchMock = responde(10)
    vi.stubGlobal('fetch', fetchMock)
    const { unmount } = render(<VisitCounter />)
    await waitFor(() => expect(document.querySelector('.visits')).not.toBeNull())
    unmount()
    render(<VisitCounter />)
    await waitFor(() => expect(document.querySelector('.visits')).not.toBeNull())

    const hits = fetchMock.mock.calls.filter(([url]) => String(url).includes('/hit/'))
    expect(hits).toHaveLength(1)
  })

  test('si el servidor falla no deja un contador roto a la vista', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('sin red')))
    render(<VisitCounter />)
    await new Promise((r) => setTimeout(r, 30))
    expect(document.querySelector('.visits')).toBeNull()
  })

  test('la cifra no vive en el navegador: se pide al servidor', async () => {
    const fetchMock = responde(7)
    vi.stubGlobal('fetch', fetchMock)
    render(<VisitCounter />)
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/^https:\/\//)
  })

  test('el icono es decorativo y la cifra tiene nombre accesible', async () => {
    vi.stubGlobal('fetch', responde(42))
    render(<VisitCounter />)
    await waitFor(() => expect(document.querySelector('.visits')).not.toBeNull())
    expect(document.querySelector('.visits__icon').getAttribute('aria-hidden')).toBe('true')
    expect(document.querySelector('.visits').getAttribute('aria-label')).toMatch(/42/)
  })

  test('la etiqueta se traduce', async () => {
    vi.stubGlobal('fetch', responde(42))
    const { rerender } = render(<VisitCounter />)
    await waitFor(() => expect(document.querySelector('.visits__label')).not.toBeNull())
    expect(document.querySelector('.visits__label').textContent).toMatch(/visitas/i)
    await i18n.changeLanguage('en')
    rerender(<VisitCounter />)
    expect(document.querySelector('.visits__label').textContent).toMatch(/views|visits/i)
    await i18n.changeLanguage('es')
  })
})

describe('VisitCounter: no choca con el aviso de cookies', () => {
  test('se aparta mientras el aviso esta en pantalla', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/visits/visits.css', 'utf8')
    // El aviso ocupa todo el ancho inferior y lo taparia por completo.
    expect(css).toMatch(/:has\(\.cookies\)[\s\S]*?\.visits/)
  })

  test('queda por encima del contenido pero por debajo de los dialogos', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/visits/visits.css', 'utf8')
    const z = css.match(/\.visits \{[^}]*z-index:\s*(\d+)/)?.[1]
    expect(Number(z)).toBeGreaterThan(0)
    expect(Number(z)).toBeLessThan(200)
  })
})

describe('VisitCounter: red bloqueada', () => {
  test('si hay una cifra guardada la muestra aunque la peticion falle', async () => {
    localStorage.setItem('visit-total', '318')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('bloqueado')))
    render(<VisitCounter />)
    await waitFor(() => expect(document.querySelector('.visits')).not.toBeNull())
    expect(document.querySelector('.visits__count').textContent).toMatch(/318/)
  })

  test('guarda la ultima cifra buena para la proxima visita', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ value: 91 }) }))
    render(<VisitCounter />)
    await waitFor(() => expect(localStorage.getItem('visit-total')).toBe('91'))
  })
})

describe('VisitCounter: origen configurable', () => {
  test('sin Supabase configurado usa el contador publico', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ value: 5 }) })
    vi.stubGlobal('fetch', fetchMock)
    render(<VisitCounter />)
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(String(fetchMock.mock.calls[0][0])).toContain('abacus')
  })

  test('el modulo expone como se construye la peticion, para poder cambiar de origen', async () => {
    const { buildRequest } = await import('./source')
    const sin = buildRequest({ count: true, env: {} })
    expect(sin.url).toContain('abacus')

    const con = buildRequest({
      count: true,
      env: { VITE_SUPABASE_URL: 'https://x.supabase.co', VITE_SUPABASE_ANON_KEY: 'k' },
    })
    expect(con.url).toBe('https://x.supabase.co/rest/v1/rpc/increment_visits')
    expect(con.init.method).toBe('POST')
    expect(con.init.headers.apikey).toBe('k')
  })

  test('con Supabase la lectura no incrementa', async () => {
    const { buildRequest } = await import('./source')
    const r = buildRequest({
      count: false,
      env: { VITE_SUPABASE_URL: 'https://x.supabase.co', VITE_SUPABASE_ANON_KEY: 'k' },
    })
    expect(r.url).toContain('get_visits')
  })
})
