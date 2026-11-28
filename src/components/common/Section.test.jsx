import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, act } from '@testing-library/react'
import Section from './Section'
import { DURACION } from './useSkeleton'

const esperar = (ms) => act(() => vi.advanceTimersByTime(ms))

const renderSection = () =>
  render(
    <Section id="stack" className="stack" forma="rejilla" bloques={4}>
      <h2>Arsenal</h2>
    </Section>
  )

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('IntersectionObserver', class {})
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

  test('al montarse se ve el esqueleto', () => {
    renderSection()
    expect(document.querySelector('.skeleton')).not.toBeNull()
    expect(document.querySelector('h2')).toBeNull()
  })

  test('el esqueleto respeta el ancho y los margenes del contenido real', () => {
    renderSection()
    expect(document.querySelector('.container > .skeleton')).not.toBeNull()
  })

  test('muestra el contenido dentro del plazo aunque no se haya navegado a la sección', () => {
    renderSection()

    esperar(DURACION - 1)
    expect(document.querySelector('h2')).toBeNull()

    esperar(1)
    expect(document.querySelector('h2')).not.toBeNull()
    expect(document.querySelector('.skeleton')).toBeNull()
  })

  test('sin IntersectionObserver el contenido se ve desde el principio', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    renderSection()
    expect(document.querySelector('h2')).not.toBeNull()
  })

  test('avisa a los lectores de pantalla mientras carga', () => {
    renderSection()
    expect(document.getElementById('stack').getAttribute('aria-busy')).toBe('true')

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
