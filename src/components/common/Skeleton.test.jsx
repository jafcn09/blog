import { describe, test, expect } from 'vitest'
import { render } from '@testing-library/react'
import Skeleton from './Skeleton'

describe('Skeleton', () => {
  test('dibuja tantos bloques como se le piden', () => {
    render(<Skeleton bloques={5} />)
    expect(document.querySelectorAll('.skeleton__bloque')).toHaveLength(5)
  })

  test('sin bloques solo deja las lineas de texto', () => {
    render(<Skeleton bloques={0} />)
    expect(document.querySelectorAll('.skeleton__bloque')).toHaveLength(0)
    expect(document.querySelectorAll('.skeleton__linea').length).toBeGreaterThan(0)
  })

  test('dibuja tantos titulares como tenga la seccion', () => {
    render(<Skeleton titulares={3} />)
    expect(document.querySelectorAll('.skeleton__linea--titulo')).toHaveLength(3)
  })

  test('la forma tambien viste al conjunto, no solo al cuerpo', () => {
    render(<Skeleton forma="hero" />)
    expect(document.querySelector('.skeleton--hero')).not.toBeNull()
  })

  test('adopta la forma del contenido que sustituye', () => {
    render(<Skeleton forma="rejilla" bloques={3} />)
    expect(document.querySelector('.skeleton__cuerpo--rejilla')).not.toBeNull()
  })

  test('queda fuera del alcance de los lectores de pantalla', () => {
    render(<Skeleton bloques={2} />)
    expect(document.querySelector('.skeleton').getAttribute('aria-hidden')).toBe('true')
  })
})
