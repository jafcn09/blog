import { describe, test, expect, beforeEach, vi } from 'vitest'
import { render } from '@testing-library/react'
import { ThemeProvider } from '../../context/ThemeContext'
import i18n from '../../i18n/i18n'
import Hero from './Hero'

beforeEach(() => {
  vi.stubGlobal('matchMedia', (media) => ({
    matches: true, media,
    addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {},
  }))
})

const renderHero = () => render(<ThemeProvider><Hero /></ThemeProvider>)

describe('Hero', () => {
  test('el titular es la afirmacion, no el nombre', () => {
    renderHero()
    const h1 = document.querySelector('h1')
    expect(h1).not.toBeNull()
    expect(h1.textContent).not.toMatch(/JHAFET\s+C[ÁA]NEPA/i)
  })

  test('muestra exactamente tres cifras', () => {
    renderHero()
    expect(document.querySelectorAll('.hero__stat')).toHaveLength(3)
  })

  test('ofrece exactamente dos llamadas a la accion', () => {
    renderHero()
    expect(document.querySelectorAll('.hero__cta a, .hero__cta button')).toHaveLength(2)
  })

  test('la primera CTA lleva al trabajo, no al contacto', () => {
    renderHero()
    expect(document.querySelector('.hero__cta a').getAttribute('href')).toBe('#work')
  })

  test('el indicador de disponibilidad comunica con texto, no solo con color', () => {
    renderHero()
    const badge = document.querySelector('.hero__availability')
    expect(badge).not.toBeNull()
    expect(badge.textContent.trim().length).toBeGreaterThan(0)
  })

  test('el punto de estado es decorativo para un lector de pantalla', () => {
    renderHero()
    expect(document.querySelector('.hero__availability-dot').getAttribute('aria-hidden')).toBe('true')
  })

  test('un placeholder sin rellenar no se muestra crudo al visitante', async () => {
    await i18n.changeLanguage('es')
    renderHero()
    expect(document.body.textContent).not.toContain('[[RELLENAR')
  })

  test('los controles de tema e idioma viven en la barra, no duplicados aqui', () => {
    renderHero()
    expect(document.querySelector('.hero__controls')).toBeNull()
  })
})

describe('Hero: la palabra acentuada', () => {
  test('el <em> de la afirmacion se renderiza como elemento, no como texto', async () => {
    await i18n.changeLanguage('es')
    renderHero()
    expect(document.querySelector('.hero__claim em')).not.toBeNull()
    expect(document.querySelector('.hero__claim').textContent).not.toContain('<em>')
  })
})

describe('Hero: el retrato', () => {
  test('muestra el retrato con texto alternativo descriptivo', () => {
    renderHero()
    const img = document.querySelector('.hero__portrait img')
    expect(img).not.toBeNull()
    expect(img.getAttribute('alt')).toMatch(/\w{4,}/)
  })

  test('el retrato no bloquea el render del titular', () => {
    renderHero()
    const img = document.querySelector('.hero__portrait img')
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('decoding', 'async')
  })
})

describe('Hero: estructura de registro', () => {
  test('separa los bloques con reglas, que son estructura y no adorno', () => {
    renderHero()
    expect(document.querySelectorAll('.hero__rule').length).toBeGreaterThanOrEqual(3)
  })

  test('el retrato muestra un esqueleto mientras la imagen carga de verdad', () => {
    renderHero()
    expect(document.querySelector('.hero__portrait .lazy-image-skeleton')).not.toBeNull()
  })

  test('las cifras no repiten lo que dice el contexto', () => {
    renderHero()
    const contexto = document.querySelector('.hero__context').textContent.toLowerCase()
    const cifras = [...document.querySelectorAll('.hero__stat-label')].map((n) => n.textContent.toLowerCase())
    for (const cifra of cifras) expect(contexto).not.toContain(cifra)
  })
})

describe('Hero: enlaces y lugar', () => {
  test('no repite ni muestra la ciudad', () => {
    renderHero()
    expect(document.body.textContent).not.toMatch(/Tumbes/i)
  })

  test('los enlaces son iconos pero conservan nombre accesible', () => {
    renderHero()
    const links = [...document.querySelectorAll('.hero__links a')]
    expect(links).toHaveLength(3)
    for (const link of links) {
      expect(link.textContent.trim(), 'el icono no debe llevar texto visible').toBe('')
      expect(link.getAttribute('aria-label')?.length, 'falta nombre accesible').toBeGreaterThan(3)
      expect(link.querySelector('svg')).not.toBeNull()
    }
  })

  test('el primer enlace abre un correo a la direccion correcta', () => {
    renderHero()
    const correo = document.querySelector('.hero__links a')
    expect(correo.getAttribute('href')).toBe('mailto:jafetcanepa@outlook.es')
  })

  test('no queda rastro de WhatsApp en el hero', () => {
    renderHero()
    expect(document.querySelector('.hero__links').innerHTML).not.toMatch(/wa\.me|whatsapp/i)
  })
})

describe('Hero: las cifras no pueden mentir', () => {
  test('la cifra de produccion se deriva del catalogo, no esta escrita a mano', async () => {
    const { PROJECT_COUNT } = await import('../../content/hero')
    renderHero()
    const valores = [...document.querySelectorAll('.hero__stat-value')].map((n) => n.textContent.trim())
    expect(valores).toContain(String(PROJECT_COUNT))
  })
})

describe('Hero: el nombre no se repite', () => {
  test('el retrato no repite el nombre que ya esta en la barra', () => {
    renderHero()
    expect(document.querySelector('.hero__portrait-name')).toBeNull()
    expect(document.querySelector('.hero')?.textContent).not.toMatch(/Jhafet/i)
  })
})
