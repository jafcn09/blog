import { describe, test, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useProjectRoute } from './useProjectRoute'

beforeEach(() => {
  window.location.hash = ''
})

describe('useProjectRoute', () => {
  test('sin hash no hay proyecto abierto', () => {
    const { result } = renderHook(() => useProjectRoute())
    expect(result.current.slug).toBeNull()
  })

  test('abrir escribe el slug en la URL', () => {
    const { result } = renderHook(() => useProjectRoute())
    act(() => result.current.open('videotranscribe'))
    expect(window.location.hash).toBe('#/proyecto/videotranscribe')
    expect(result.current.slug).toBe('videotranscribe')
  })

  test('cerrar lo retira de la URL', () => {
    const { result } = renderHook(() => useProjectRoute())
    act(() => result.current.open('videotranscribe'))
    act(() => result.current.close())
    expect(result.current.slug).toBeNull()
  })

  test('un slug inexistente no abre nada', () => {
    window.location.hash = '#/proyecto/no-existe'
    const { result } = renderHook(() => useProjectRoute())
    expect(result.current.slug).toBeNull()
  })

  test('responde al boton atras del navegador', () => {
    const { result } = renderHook(() => useProjectRoute())
    act(() => result.current.open('prism-pr'))
    act(() => {
      window.location.hash = ''
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(result.current.slug).toBeNull()
  })

  test('una URL compartida abre el proyecto al cargar', () => {
    window.location.hash = '#/proyecto/sistema-de-citas'
    const { result } = renderHook(() => useProjectRoute())
    expect(result.current.slug).toBe('sistema-de-citas')
  })
})
