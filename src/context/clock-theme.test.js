import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'

const html = readFileSync('index.html', 'utf8')
const inline = html.match(/<script>([\s\S]*?)<\/script>/)?.[1]

const temaALas = (hora) => {
  vi.setSystemTime(new Date(2026, 0, 15, hora, 30, 0))
  document.documentElement.removeAttribute('data-theme')
  new Function(inline)()
  return document.documentElement.getAttribute('data-theme')
}

beforeEach(() => {
  vi.useFakeTimers()
  sessionStorage.clear()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('el tema lo decide el reloj, y lo decide index.html', () => {
  test('index.html pinta el tema antes de que cargue el JS', () => {
    expect(inline).toBeTruthy()
  })

  test.each([22, 23, 0, 3, 6])('a las %i es de noche', (hora) => {
    expect(temaALas(hora)).toBe('dark')
  })

  test.each([7, 9, 14, 19, 21])('a las %i es de dia', (hora) => {
    expect(temaALas(hora)).toBe('light')
  })

  test('respeta lo que eligio el visitante en esta visita', () => {
    sessionStorage.setItem('theme', 'light')
    expect(temaALas(23)).toBe('light')
  })
})
