import { describe, test, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { CREDENTIALS } from '../../content/credentials'
import i18n from '../../i18n/i18n'
import Credentials from './Credentials'

describe('Credentials', () => {
  test('lista los siete eventos', () => {
    render(<Credentials />)
    expect(document.querySelectorAll('.credentials__row')).toHaveLength(CREDENTIALS.length)
  })

  test('cada fila dice ano, evento, organizador y rol real', () => {
    render(<Credentials />)
    const fila = document.querySelector('.credentials__row')
    for (const sel of ['.credentials__year', '.credentials__name', '.credentials__org', '.credentials__role'])
      expect(fila.querySelector(sel).textContent.trim(), sel).not.toBe('')
  })

  test('el titulo no promete formacion donde hubo asistencia', () => {
    render(<Credentials />)
    expect(document.querySelector('.credentials__title').textContent).not.toMatch(/formaci[oó]n|training|estudi/i)
  })

  test('no llama ponencia a lo que fue asistencia', () => {
    render(<Credentials />)
    const roles = [...document.querySelectorAll('.credentials__role')].map((n) => n.textContent)
    for (const rol of roles) expect(rol).not.toMatch(/ponente|speaker|charla|talk/i)
  })

  test('las filas son botones y abren el visor en su foto', () => {
    render(<Credentials />)
    const filas = document.querySelectorAll('.credentials__row button')
    expect(filas).toHaveLength(CREDENTIALS.length)
    fireEvent.click(filas[2])
    expect(document.querySelector('.lightbox__current img').getAttribute('src')).toBe(CREDENTIALS[2].image)
  })

  test('el visor recorre todas las fotos, no solo la pulsada', () => {
    render(<Credentials />)
    fireEvent.click(document.querySelectorAll('.credentials__row button')[0])
    expect(document.querySelector('.lightbox__counter').textContent).toContain(String(CREDENTIALS.length))
  })

  test('los titulos se traducen', async () => {
    await i18n.changeLanguage('en')
    const { rerender } = render(<Credentials />)
    rerender(<Credentials />)
    expect(document.querySelector('.credentials__label').textContent).toMatch(/accreditation|credential/i)
    await i18n.changeLanguage('es')
  })

  test('la seccion tiene id para la navegacion', () => {
    render(<Credentials />)
    expect(document.getElementById('credentials')).not.toBeNull()
  })
})
