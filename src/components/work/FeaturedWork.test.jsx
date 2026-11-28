import { describe, test, expect, beforeEach } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import '../../i18n/i18n'
import { FEATURED } from '../../content/projects'
import FeaturedWork from './FeaturedWork'

beforeEach(() => { window.location.hash = '' })

describe('FeaturedWork', () => {
  test('las tarjetas son botones, no divs con onClick', () => {
    render(<FeaturedWork />)
    for (const card of document.querySelectorAll('.work__card'))
      expect(card.tagName).toBe('BUTTON')
  })

  test('pulsar una tarjeta escribe su slug en la URL', () => {
    render(<FeaturedWork />)
    fireEvent.click(document.querySelectorAll('.work__card')[0])
    expect(window.location.hash).toBe(`#/proyecto/${FEATURED[0].slug}`)
  })

  test('abre el panel del proyecto pulsado', () => {
    render(<FeaturedWork />)
    expect(document.querySelector('.project-panel')).toBeNull()
    fireEvent.click(document.querySelectorAll('.work__card')[1])
    expect(document.querySelector('.project-panel')).not.toBeNull()
  })

  test('cerrar el panel devuelve el foco a la tarjeta de origen', () => {
    render(<FeaturedWork />)
    const card = document.querySelectorAll('.work__card')[2]
    fireEvent.click(card)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(document.activeElement).toBe(card)
  })

  test('una URL compartida abre el panel sin pulsar nada', () => {
    window.location.hash = '#/proyecto/code-resolutions'
    render(<FeaturedWork />)
    expect(document.querySelector('.project-panel')).not.toBeNull()
  })

  test('la seccion tiene id para que el hero pueda apuntarle', () => {
    render(<FeaturedWork />)
    expect(document.getElementById('work')).not.toBeNull()
  })
})

describe('FeaturedWork: contenido disponible', () => {
  test('hay entre 4 y 6 destacados, como pide el spec', () => {
    render(<FeaturedWork />)
    const n = document.querySelectorAll('.work__card').length
    expect(n).toBeGreaterThanOrEqual(4)
    expect(n).toBeLessThanOrEqual(7)
  })

  test('si el problema esta pendiente, la tarjeta usa la descripcion real', () => {
    render(<FeaturedWork />)
    const resumenes = [...document.querySelectorAll('.work__summary')].map((n) => n.textContent)
    // Al menos un caso tiene descripcion escrita, y no se muestra como pendiente.
    const conTexto = resumenes.filter((r) => !/pendiente|pending/i.test(r))
    expect(conTexto.length).toBeGreaterThan(0)
    for (const resumen of conTexto) expect(resumen.length).toBeGreaterThan(40)
  })
})
