import { describe, test, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { EVENTS } from '../../content/events'
import i18n from '../../i18n/i18n'
import Events from './Events'

describe('Events', () => {
  test('lista los siete eventos', () => {
    render(<Events />)
    expect(document.querySelectorAll('.events__row')).toHaveLength(EVENTS.length)
  })

  test('cada fila dice ano, evento, organizador y rol real', () => {
    render(<Events />)
    const fila = document.querySelector('.events__row')
    for (const sel of ['.events__year', '.events__name', '.events__org', '.events__role'])
      expect(fila.querySelector(sel).textContent.trim(), sel).not.toBe('')
  })

  test('no llama ponencia a lo que fue asistencia', () => {
    render(<Events />)
    const roles = [...document.querySelectorAll('.events__role')].map((n) => n.textContent)
    for (const rol of roles) expect(rol).not.toMatch(/ponente|speaker|charla|talk/i)
  })

  test('las filas son botones y abren el visor en su foto', () => {
    render(<Events />)
    const filas = document.querySelectorAll('.events__row button')
    expect(filas).toHaveLength(EVENTS.length)
    fireEvent.click(filas[2])
    expect(document.querySelector('.lightbox__current img').getAttribute('src')).toBe(EVENTS[2].image)
  })

  test('el visor recorre todas las fotos, no solo la pulsada', () => {
    render(<Events />)
    fireEvent.click(document.querySelectorAll('.events__row button')[0])
    expect(document.querySelector('.lightbox__counter').textContent).toContain(String(EVENTS.length))
  })

  test('los titulos se traducen', async () => {
    await i18n.changeLanguage('en')
    const { rerender } = render(<Events />)
    rerender(<Events />)
    expect(document.querySelector('.events__label').textContent).toMatch(/training|events/i)
    await i18n.changeLanguage('es')
  })

  test('la seccion tiene id para la navegacion', () => {
    render(<Events />)
    expect(document.getElementById('events')).not.toBeNull()
  })
})
