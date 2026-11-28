import { describe, test, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ARCHIVE, FEATURED } from '../../content/projects'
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
  const galerias = [...FEATURED, ...ARCHIVE].filter((p) => p.gallery?.length > 1)

  test.each(galerias)('activa la galería deslizante para $slug', (project) => {
    render(<ProjectPanel project={project} onClose={() => {}} />)
    expect(screen.getByRole('dialog')).toHaveClass('project-panel--gallery')
  })

  test('un proyecto sin galeria muestra solo su imagen', () => {
    const sinGaleria = FEATURED.find((p) => !p.gallery)
    render(<ProjectPanel project={sinGaleria} onClose={() => {}} />)
    expect(document.querySelectorAll('.project-panel__shot')).toHaveLength(1)
    expect(screen.getByRole('dialog')).not.toHaveClass('project-panel--gallery')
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

describe('ProjectPanel: las fotos', () => {
  const conGaleria = FEATURED.find((p) => p.gallery && p.gallery.length > 3)

  test('muestra solo las tres primeras, no todas', () => {
    render(<ProjectPanel project={conGaleria} onClose={() => {}} />)
    expect(document.querySelectorAll('.project-panel__shot')).toHaveLength(3)
  })

  test('pulsar una foto abre el carrusel en esa foto', () => {
    render(<ProjectPanel project={conGaleria} onClose={() => {}} />)
    expect(document.querySelector('.lightbox')).toBeNull()
    fireEvent.click(document.querySelectorAll('.project-panel__shot')[1])
    expect(document.querySelector('.lightbox')).not.toBeNull()
    expect(document.querySelector('.lightbox__current img').getAttribute('src'))
      .toBe(conGaleria.gallery[1])
  })

  test('las fotos son botones, no imagenes sueltas con onClick', () => {
    render(<ProjectPanel project={conGaleria} onClose={() => {}} />)
    for (const shot of document.querySelectorAll('.project-panel__shot'))
      expect(shot.tagName).toBe('BUTTON')
  })
})

describe('ProjectPanel: comodidad de lectura', () => {
  test('el texto del panel no corre a lo ancho del contenedor', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/work/work.css', 'utf8')
    expect(css).toMatch(/\.project-panel__body p \{[^}]*max-width:\s*var\(--prose-max\)/)
  })
})

describe('ProjectPanel en movil', () => {
  const conGaleria = FEATURED.find((p) => p.gallery && p.gallery.length > 3)

  test('el boton de cerrar vive en una barra, no flotando sobre la foto', () => {
    render(<ProjectPanel project={conGaleria} onClose={() => {}} />)
    const cerrar = document.querySelector('.project-panel__close')
    expect(cerrar.closest('.project-panel__bar')).not.toBeNull()
  })

  test('hay un boton explicito para ver todas las capturas', () => {
    render(<ProjectPanel project={conGaleria} onClose={() => {}} />)
    const ver = document.querySelector('.project-panel__see-all')
    expect(ver).not.toBeNull()
    expect(ver.textContent).toContain(String(conGaleria.gallery.length))
  })

  test('ese boton abre el carrusel en la primera foto', () => {
    render(<ProjectPanel project={conGaleria} onClose={() => {}} />)
    fireEvent.click(document.querySelector('.project-panel__see-all'))
    expect(document.querySelector('.lightbox__current img').getAttribute('src'))
      .toBe(conGaleria.gallery[0])
  })

  test('en movil solo se ve una captura: el resto se oculta por CSS', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/work/work.css', 'utf8')
    expect(css).toMatch(/\.project-panel__shots\.is-gallery[^{]*>\s*\*\s*\+\s*\*\s*\{[^}]*display:\s*none/)
  })

  test('la tira de capturas ya no se desplaza en horizontal', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/work/work.css', 'utf8')
    const bloque = css.match(/\.project-panel__shots\.is-gallery \{[^}]*\}/)?.[0] ?? ''
    expect(bloque).not.toMatch(/overflow-x:\s*auto/)
    expect(bloque).not.toMatch(/scroll-snap/)
  })
})

describe('ProjectPanel: el visor tapa todo lo demas', () => {
  const conGaleria = FEATURED.find((p) => p.gallery && p.gallery.length > 3)

  test('con el visor abierto, el panel queda oculto', () => {
    render(<ProjectPanel project={conGaleria} onClose={() => {}} />)
    const articulo = document.querySelector('.project-panel')
    expect(articulo.hidden).toBe(false)
    fireEvent.click(document.querySelectorAll('.project-panel__shot')[0])
    expect(articulo.hidden).toBe(true)
  })

  test('al cerrar el visor el panel vuelve', () => {
    render(<ProjectPanel project={conGaleria} onClose={() => {}} />)
    fireEvent.click(document.querySelectorAll('.project-panel__shot')[0])
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(document.querySelector('.project-panel').hidden).toBe(false)
  })

  test('Escape con el visor abierto cierra el visor, no el panel', () => {
    const onClose = vi.fn()
    render(<ProjectPanel project={conGaleria} onClose={onClose} />)
    fireEvent.click(document.querySelectorAll('.project-panel__shot')[0])
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()
    expect(document.querySelector('.lightbox')).toBeNull()
  })

  test('el fondo del visor es opaco, no deja ver lo de atras', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/components/work/work.css', 'utf8')
    const bloque = css.match(/\.lightbox__overlay \{[^}]*\}/)?.[0] ?? ''
    expect(bloque).toMatch(/background:\s*var\(--bg\)/)
  })
})
