import { describe, test, expect, beforeEach } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { ARCHIVE } from '../../content/projects'
import '../../i18n/i18n'
import ProjectArchive from './ProjectArchive'

beforeEach(() => { window.location.hash = '' })

describe('ProjectArchive', () => {
  test('lista todos los proyectos del archivo', () => {
    render(<ProjectArchive />)
    expect(document.querySelectorAll('.archive__row')).toHaveLength(ARCHIVE.length)
  })

  test('cada fila muestra ano, nombre y cliente', () => {
    render(<ProjectArchive />)
    const fila = document.querySelector('.archive__row')
    expect(fila.querySelector('.archive__year').textContent.trim()).not.toBe('')
    expect(fila.querySelector('.archive__name').textContent.trim()).not.toBe('')
    expect(fila.querySelector('.archive__client').textContent.trim()).not.toBe('')
  })

  test('una fila con caso escrito abre el panel; una sin el, no', () => {
    render(<ProjectArchive />)
    const conCaso = ARCHIVE.filter((p) => p.problemKey).length
    expect(conCaso).toBeGreaterThan(0)
    expect(document.querySelectorAll('.archive__row button')).toHaveLength(conCaso)
  })

  test('una fila sin caso enlaza directamente al sitio en produccion', () => {
    render(<ProjectArchive />)
    const enlaces = [...document.querySelectorAll('.archive__row a')]
    expect(enlaces.length).toBeGreaterThan(0)
    for (const a of enlaces) {
      expect(a.getAttribute('href')).toMatch(/^https?:\/\//)
      expect(a.getAttribute('rel')).toContain('noreferrer')
    }
  })

  test('abrir desde el archivo escribe el slug en la URL', () => {
    render(<ProjectArchive />)
    const boton = document.querySelector('.archive__row button')
    fireEvent.click(boton)
    expect(window.location.hash).toMatch(/^#\/proyecto\//)
    expect(document.querySelector('.project-panel')).not.toBeNull()
  })

  test('la seccion tiene id para la navegacion', () => {
    render(<ProjectArchive />)
    expect(document.getElementById('archive')).not.toBeNull()
  })
})

describe('ProjectArchive: orden', () => {
  test('los proyectos van del mas reciente al mas antiguo', () => {
    render(<ProjectArchive />)
    const anos = [...document.querySelectorAll('.archive__year')]
      .map((n) => parseInt(n.textContent, 10))
    const ordenados = [...anos].sort((a, b) => b - a)
    expect(anos).toEqual(ordenados)
  })

  test('dentro del mismo ano el orden es estable, no aleatorio', () => {
    const { unmount } = render(<ProjectArchive />)
    const primera = [...document.querySelectorAll('.archive__name')].map((n) => n.textContent)
    unmount()
    render(<ProjectArchive />)
    const segunda = [...document.querySelectorAll('.archive__name')].map((n) => n.textContent)
    expect(segunda).toEqual(primera)
  })
})
