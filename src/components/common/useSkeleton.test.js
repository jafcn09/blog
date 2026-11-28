import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { DURACION, useSkeleton } from './useSkeleton'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('useSkeleton', () => {
  test('desaparece al cumplirse el plazo, dentro de los primeros cinco segundos', () => {
    expect(DURACION).toBeLessThanOrEqual(5000)
    const { result } = renderHook(() => useSkeleton())
    expect(result.current).toBe(true)

    act(() => vi.advanceTimersByTime(DURACION - 1))
    expect(result.current).toBe(true)

    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe(false)
  })

  test('puede desaparecer antes y libera el temporizador', () => {
    const { result, rerender } = renderHook((activo) => useSkeleton(activo), { initialProps: true })

    rerender(false)

    expect(result.current).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })
})
