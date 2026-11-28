import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, act } from '@testing-library/react'
import Section from './Section'
import { DURACION } from './useSkeleton'

let observadores = []

class IntersectionObserverFalso {
  constructor(callback) {
    this.callback = callback
    observadores.push(this)
  }
  observe() {}
  unobserve() {}
  disconnect() {}
  entrar() {
    this.callback([{ isIntersecting: true }])
  }
}

const bajarHasta = () => act(() => observadores.forEach((o) => o.entrar()))
const esperar = (ms) => act(() => vi.advanceTimersByTime(ms))

const renderSection = () =>
  render(
    <Section id="stack" className="stack" forma="rejilla" bloques={4}>
      <h2>Arsenal</h2>
    </Section>
  )

beforeEach(() => {
  observadores = []
  vi.useFakeTimers()
  vi.stubGlobal('IntersectionObserver', IntersectionObserverFalso)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('Section', () => {
  test('conserva el id y la clase, para que los enlaces del menu sigan funcionando', () => {
    renderSection()
    const seccion = document.getElementById('stack')
    expect(seccion.tagName).toBe('SECTION')
    expect(seccion.className).toBe('stack')
  })

  test('antes de llegar a ella se ve el esqueleto, no el contenido', () => {
    renderSection()
    expect(document.querySelector('.skeleton')).not.toBeNull()
    expect(document.querySelector('h2')).toBeNull()
  })

  test('el esqueleto respeta el ancho y los margenes del contenido real', () => {
    renderSection()
    expect(document.querySelector('.container > .skeleton')).not.toBeNull()
  })

  test('al bajar hasta ella el contenido tarda cinco segundos en aparecer', () => {
    renderSection()
    bajarHasta()

    esperar(DURACION - 1)
    expect(document.querySelector('h2')).toBeNull()

    esperar(1)
    expect(document.querySelector('h2')).not.toBeNull()
    expect(document.querySelector('.skeleton')).toBeNull()
  })

  test('avisa a los lectores de pantalla mientras carga', () => {
    renderSection()
    expect(document.getElementById('stack').getAttribute('aria-busy')).toBe('true')

    bajarHasta()
    esperar(DURACION)
    expect(document.getElementById('stack').getAttribute('aria-busy')).toBe('false')
  })
})

describe('Section con otra etiqueta', () => {
  test('la cabecera de la pagina sigue siendo un header', () => {
    render(
      <Section etiqueta="header" id="hero" className="hero" forma="texto" bloques={2}>
        <h1>Jhafet</h1>
      </Section>
    )
    expect(document.getElementById('hero').tagName).toBe('HEADER')
  })
})
