import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSkeleton, DURACION } from './useSkeleton'

let observadores = []

class IntersectionObserverFalso {
  constructor(callback) {
    this.callback = callback
    observadores.push(this)
  }
  observe() {}
  unobserve() {}
  disconnect() {
    this.desconectado = true
  }
  entrar() {
    this.callback([{ isIntersecting: true }])
  }
}

const entrarEnPantalla = () => act(() => observadores.forEach((o) => o.entrar()))
const esperar = (ms) => act(() => vi.advanceTimersByTime(ms))

beforeEach(() => {
  observadores = []
  vi.useFakeTimers()
  vi.stubGlobal('IntersectionObserver', IntersectionObserverFalso)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('useSkeleton', () => {
  test('la espera dura cinco segundos', () => {
    expect(DURACION).toBe(5000)
  })

  test('empieza mostrando el esqueleto', () => {
    const { result } = renderHook(() => useSkeleton())
    expect(result.current.cargando).toBe(true)
  })

  test('no lo quita mientras la seccion siga fuera de pantalla', () => {
    const { result } = renderHook(() => useSkeleton())
    esperar(DURACION * 3)
    expect(result.current.cargando).toBe(true)
  })

  test('muestra el contenido cinco segundos despues de entrar en pantalla', () => {
    const { result } = renderHook(() => useSkeleton())

    entrarEnPantalla()
    esperar(DURACION - 1)
    expect(result.current.cargando).toBe(true)

    esperar(1)
    expect(result.current.cargando).toBe(false)
  })

  test('deja de observar en cuanto la seccion ha entrado', () => {
    renderHook(() => useSkeleton())
    entrarEnPantalla()
    expect(observadores[0].desconectado).toBe(true)
  })

  test('el esqueleto no vuelve si se pasa otra vez por la seccion', () => {
    const { result } = renderHook(() => useSkeleton())

    entrarEnPantalla()
    esperar(DURACION)
    entrarEnPantalla()

    expect(result.current.cargando).toBe(false)
  })

  test('sin IntersectionObserver el contenido se ve desde el principio', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const { result } = renderHook(() => useSkeleton())
    expect(result.current.cargando).toBe(false)
  })
})
