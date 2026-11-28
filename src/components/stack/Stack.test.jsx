import { describe, test, expect } from 'vitest'
import { render } from '@testing-library/react'
import { STACK } from '../../content/stack'
import i18n from '../../i18n/i18n'
import Stack from './Stack'

describe('Stack', () => {
  test('rinde las cuatro categorias como filas de una ficha', () => {
    render(<Stack />)
    expect(document.querySelectorAll('.stack__row')).toHaveLength(STACK.length)
  })

  test('cada fila es un par etiqueta-valor semantico', () => {
    render(<Stack />)
    expect(document.querySelectorAll('.stack__list dt')).toHaveLength(STACK.length)
    expect(document.querySelectorAll('.stack__list dd')).toHaveLength(STACK.length)
  })

  test('muestra todas las tecnologias, sin recortes', () => {
    render(<Stack />)
    const total = STACK.reduce((n, group) => n + group.items.length, 0)
    expect(document.querySelectorAll('.stack__item')).toHaveLength(total)
  })

  test('los nombres de tecnologia no pasan por i18n', () => {
    render(<Stack />)
    const nombres = [...document.querySelectorAll('.stack__item')].map((n) => n.textContent)
    expect(nombres).toContain('PostgreSQL')
    expect(nombres).toContain('Golang')
  })

  test('las etiquetas de categoria si se traducen', async () => {
    await i18n.changeLanguage('es')
    const { rerender } = render(<Stack />)
    expect(document.body.textContent).toContain('Bases de Datos')
    await i18n.changeLanguage('en')
    rerender(<Stack />)
    expect(document.body.textContent).toContain('Databases')
  })

  test('no quedan erratas conocidas en los nombres', () => {
    const todos = STACK.flatMap((g) => g.items)
    expect(todos).not.toContain('Driblle')
    expect(todos).not.toContain('NestJs')
  })

  test('la seccion tiene id para la navegacion', () => {
    render(<Stack />)
    expect(document.getElementById('stack')).not.toBeNull()
  })
})
