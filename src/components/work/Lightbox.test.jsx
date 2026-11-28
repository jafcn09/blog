import { describe, test, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '../../i18n/i18n'
import Lightbox from './Lightbox'

const shots = ['/a.webp', '/b.webp', '/c.webp', '/d.webp']

const abrir = (props = {}) =>
  render(<Lightbox shots={shots} index={0} alt="demo" onClose={() => {}} {...props} />)

describe('Lightbox', () => {
  test('muestra la imagen del indice recibido', () => {
    abrir({ index: 2 })
    expect(document.querySelector('.lightbox__current img').getAttribute('src')).toBe('/c.webp')
  })

  test('avanza y retrocede con los botones', () => {
    abrir()
    fireEvent.click(screen.getByRole('button', { name: /siguiente|next/i }))
    expect(document.querySelector('.lightbox__current img').getAttribute('src')).toBe('/b.webp')
    fireEvent.click(screen.getByRole('button', { name: /anterior|previous/i }))
    expect(document.querySelector('.lightbox__current img').getAttribute('src')).toBe('/a.webp')
  })

  test('da la vuelta en los extremos', () => {
    abrir({ index: 0 })
    fireEvent.click(screen.getByRole('button', { name: /anterior|previous/i }))
    expect(document.querySelector('.lightbox__current img').getAttribute('src')).toBe('/d.webp')
  })

  test('se navega con las flechas del teclado', () => {
    abrir()
    fireEvent.keyDown(document, { key: 'ArrowRight' })
    expect(document.querySelector('.lightbox__current img').getAttribute('src')).toBe('/b.webp')
    fireEvent.keyDown(document, { key: 'ArrowLeft' })
    expect(document.querySelector('.lightbox__current img').getAttribute('src')).toBe('/a.webp')
  })

  test('Escape cierra', () => {
    const onClose = vi.fn()
    abrir({ onClose })
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('dice en que foto estas', () => {
    abrir({ index: 1 })
    expect(document.querySelector('.lightbox__counter').textContent).toContain('2')
    expect(document.querySelector('.lightbox__counter').textContent).toContain('4')
  })

  test('las miniaturas saltan a su foto', () => {
    abrir()
    fireEvent.click(document.querySelectorAll('.lightbox__thumb')[3])
    expect(document.querySelector('.lightbox__current img').getAttribute('src')).toBe('/d.webp')
  })

  test('con una sola foto no ofrece navegacion', () => {
    render(<Lightbox shots={['/solo.webp']} index={0} alt="demo" onClose={() => {}} />)
    expect(screen.queryByRole('button', { name: /siguiente|next/i })).toBeNull()
    expect(document.querySelector('.lightbox__counter')).toBeNull()
  })

  test('es un dialogo con nombre y recibe el foco', () => {
    abrir()
    const caja = document.querySelector('.lightbox')
    expect(caja.getAttribute('role')).toBe('dialog')
    expect(caja.getAttribute('aria-modal')).toBe('true')
    expect(document.activeElement).toBe(caja)
  })
})
