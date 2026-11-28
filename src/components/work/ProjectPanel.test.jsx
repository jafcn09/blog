import { describe, test, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { FEATURED } from '../../content/projects'
import '../../i18n/i18n'
import ProjectPanel from './ProjectPanel'

const project = FEATURED[0]

describe('ProjectPanel', () => {
  test('el foco entra en el panel al abrirlo', () => {
    render(<ProjectPanel project={project} onClose={() => {}} />)
    expect(document.activeElement).toBe(document.querySelector('.project-panel'))
  })

  test('Escape lo cierra', () => {
    const onClose = vi.fn()
    render(<ProjectPanel project={project} onClose={onClose} />)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('pulsar fuera lo cierra, pulsar dentro no', () => {
    const onClose = vi.fn()
    render(<ProjectPanel project={project} onClose={onClose} />)
    fireEvent.click(document.querySelector('.project-panel'))
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(document.querySelector('.project-panel__overlay'))
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('es un dialogo anunciado como tal y con nombre', () => {
    render(<ProjectPanel project={project} onClose={() => {}} />)
    const panel = document.querySelector('.project-panel')
    expect(panel.getAttribute('role')).toBe('dialog')
    expect(panel.getAttribute('aria-modal')).toBe('true')
    expect(panel.getAttribute('aria-labelledby')).toBeTruthy()
  })

  test('el boton de cerrar tiene nombre accesible', () => {
    render(<ProjectPanel project={project} onClose={() => {}} />)
    expect(screen.getByRole('button', { name: /cerrar|close/i })).toBeInTheDocument()
  })

  test('sin proyecto no renderiza nada', () => {
    const { container } = render(<ProjectPanel project={null} onClose={() => {}} />)
    expect(container).toBeEmptyDOMElement()
  })

  test('bloquea el scroll del fondo mientras esta abierto', () => {
    const { unmount } = render(<ProjectPanel project={project} onClose={() => {}} />)
    expect(document.body.style.overflow).toBe('hidden')
    unmount()
    expect(document.body.style.overflow).toBe('')
  })

  test('un campo sin rellenar no muestra el marcador crudo', () => {
    render(<ProjectPanel project={project} onClose={() => {}} />)
    const visible = document.querySelector('.project-panel').textContent
    if (import.meta.env.PROD) expect(visible).not.toContain('[[RELLENAR')
  })
})

describe('ProjectPanel: galeria', () => {
  const conGaleria = FEATURED.find((p) => p.gallery)

  test('un proyecto con varias capturas las muestra todas', () => {
    render(<ProjectPanel project={conGaleria} onClose={() => {}} />)
    expect(document.querySelectorAll('.project-panel__shot')).toHaveLength(conGaleria.gallery.length)
  })

  test('un proyecto sin galeria muestra solo su imagen', () => {
    const sinGaleria = FEATURED.find((p) => !p.gallery)
    render(<ProjectPanel project={sinGaleria} onClose={() => {}} />)
    expect(document.querySelectorAll('.project-panel__shot')).toHaveLength(1)
  })
})

describe('ProjectPanel: proyecto sin enlace publico', () => {
  test('un proyecto sin link no muestra un boton de visita roto', () => {
    const sinLink = FEATURED.find((p) => !p.link)
    expect(sinLink, 'deberia haber al menos un proyecto sin enlace').toBeDefined()
    render(<ProjectPanel project={sinLink} onClose={() => {}} />)
    const visita = [...document.querySelectorAll('a')].filter((a) => a.getAttribute('href'))
    expect(visita).toHaveLength(0)
  })

  test('explica por que no hay enlace, en lugar de callar', () => {
    const sinLink = FEATURED.find((p) => !p.link)
    render(<ProjectPanel project={sinLink} onClose={() => {}} />)
    expect(document.querySelector('.project-panel__no-link')).not.toBeNull()
  })
})
