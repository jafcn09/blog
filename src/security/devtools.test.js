import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import { blindar } from './devtools'

let desblindar = () => {}

const pulsar = (init) => {
  const evento = new KeyboardEvent('keydown', { cancelable: true, ...init })
  document.dispatchEvent(evento)
  return evento.defaultPrevented
}

const clicDerecho = () => {
  const evento = new MouseEvent('contextmenu', { cancelable: true })
  document.dispatchEvent(evento)
  return evento.defaultPrevented
}

beforeEach(() => {
  vi.useFakeTimers()
  desblindar = blindar()
})

afterEach(() => {
  desblindar()
  vi.useRealTimers()
})

describe('blindar', () => {
  test('bloquea el clic derecho', () => {
    expect(clicDerecho()).toBe(true)
  })

  test.each([
    ['F12', { key: 'F12' }],
    ['Ctrl+Shift+I', { key: 'I', ctrlKey: true, shiftKey: true }],
    ['Ctrl+Shift+J', { key: 'J', ctrlKey: true, shiftKey: true }],
    ['Ctrl+Shift+C', { key: 'C', ctrlKey: true, shiftKey: true }],
    ['Cmd+Alt+I', { key: 'i', metaKey: true, altKey: true }],
    ['Ctrl+U', { key: 'u', ctrlKey: true }],
    ['Ctrl+S', { key: 's', ctrlKey: true }],
  ])('bloquea %s', (_nombre, init) => {
    expect(pulsar(init)).toBe(true)
  })

  test.each([
    ['una letra', { key: 'a' }],
    ['Tab', { key: 'Tab' }],
    ['Enter', { key: 'Enter' }],
    ['Ctrl+C', { key: 'c', ctrlKey: true }],
    ['Ctrl+V', { key: 'v', ctrlKey: true }],
    ['flecha abajo', { key: 'ArrowDown' }],
  ])('deja pasar %s', (_nombre, init) => {
    expect(pulsar(init)).toBe(false)
  })

  test('silencia la consola', () => {
    desblindar()
    const real = console.log
    desblindar = blindar()

    expect(console.log).not.toBe(real)
    expect(() => console.log('nada')).not.toThrow()
  })

  test('vigila con un solo temporizador', () => {
    expect(vi.getTimerCount()).toBe(1)
  })

  test('al limpiar deja de bloquear y devuelve la consola', () => {
    const original = console.log
    desblindar()
    desblindar = () => {}

    expect(clicDerecho()).toBe(false)
    expect(pulsar({ key: 'F12' })).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
    expect(console.log).not.toBe(original)
  })
})
