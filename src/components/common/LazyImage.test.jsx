import { describe, test, expect, vi } from 'vitest'
import { act, render, screen, fireEvent } from '@testing-library/react'
import LazyImage from './LazyImage'

describe('LazyImage', () => {
  test('usa carga diferida y decodificacion asincrona nativas', () => {
    render(<LazyImage src="/x.jpg" alt="retrato" />)
    const img = screen.getByAltText('retrato')
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('decoding', 'async')
  })

  test('marca la imagen como cargada al dispararse onLoad', () => {
    render(<LazyImage src="/x.jpg" alt="retrato" />)
    const img = screen.getByAltText('retrato')
    expect(img.className).not.toContain('loaded')
    fireEvent.load(img)
    expect(img.className).toContain('loaded')
  })

  test('muestra un estado de error si la imagen falla', () => {
    render(<LazyImage src="/roto.jpg" alt="retrato" />)
    expect(document.querySelector('.lazy-image-error')).toBeNull()
    fireEvent.error(screen.getByAltText('retrato'))
    expect(document.querySelector('.lazy-image-error')).not.toBeNull()
  })
})

describe('el esqueleto de carga', () => {
  test('tiene brillo animado mientras la imagen carga de verdad', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/common/lazyImage.css', 'utf8')
    expect(css).toMatch(/\.lazy-image-skeleton::after/)
    expect(css).toMatch(/animation:\s*lazyShimmer[^;]*infinite/)
  })

  test('el esqueleto desaparece cuando la imagen termina de cargar', () => {
    render(<LazyImage src="/x.jpg" alt="retrato" />)
    expect(document.querySelector('.lazy-image-skeleton')).not.toBeNull()
    fireEvent.load(screen.getByAltText('retrato'))
    expect(document.querySelector('.lazy-image-skeleton')).toBeNull()
  })

  test('el esqueleto desaparece dentro de cinco segundos y la imagen aún puede cargar', () => {
    vi.useFakeTimers()
    try {
      render(<LazyImage src="/lenta.jpg" alt="retrato" />)
      act(() => vi.advanceTimersByTime(5000))
      expect(document.querySelector('.lazy-image-skeleton')).toBeNull()

      const img = screen.getByAltText('retrato')
      fireEvent.load(img)
      expect(img).toHaveClass('loaded')
    } finally {
      vi.useRealTimers()
    }
  })
})
