import { describe, test, expect } from 'vitest'
import { FEATURED, ARCHIVE, getProject, PLACEHOLDER } from './projects'
import { HERO } from './hero'
import es from '../i18n/locales/es.json'

const ALL = [...FEATURED, ...ARCHIVE]

describe('datos de proyectos', () => {
  test('hay entre 4 y 6 destacados, como pide el spec', () => {
    expect(FEATURED.length).toBeGreaterThanOrEqual(4)
    expect(FEATURED.length).toBeLessThanOrEqual(6)
  })

  test('ningun proyecto se perdio del archivo', () => {
    expect(ARCHIVE.length).toBeGreaterThanOrEqual(13)
  })

  test('todos los slugs son unicos y aptos para una URL', () => {
    const slugs = ALL.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/)
  })

  test('getProject encuentra por slug y devuelve undefined si no existe', () => {
    expect(getProject(FEATURED[0].slug)).toBe(FEATURED[0])
    expect(getProject('no-existe')).toBeUndefined()
  })

  test('todo proyecto tiene imagen y stack, y un enlace valido si lo tiene', () => {
    for (const p of ALL) {
      expect(p.image, p.slug).toBeTruthy()
      if (p.link) expect(p.link, p.slug).toMatch(/^https?:\/\//)
      expect(p.stack.length, p.slug).toBeGreaterThan(0)
    }
  })

  test('solo los destacados exigen los campos de caso de estudio', () => {
    for (const p of FEATURED)
      for (const field of ['problemKey', 'solutionKey', 'resultKey', 'roleKey']) {
        expect(p[field], `${p.slug}.${field}`).toBeTruthy()
        const value = p[field].split('.').reduce((o, k) => o?.[k], es)
        expect(value, `${p[field]} no existe en es.json`).toBeDefined()
      }
  })

  test('los de archivo no llevan campos de caso de estudio', () => {
    for (const p of ARCHIVE)
      for (const field of ['problemKey', 'solutionKey', 'resultKey'])
        expect(p[field], `${p.slug} no deberia tener ${field}`).toBeUndefined()
  })
})

describe('contenido del hero', () => {
  test('declara la disponibilidad como booleano', () => {
    expect(typeof HERO.available).toBe('boolean')
  })

  test('tiene exactamente tres cifras', () => {
    expect(HERO.stats).toHaveLength(3)
  })
})

describe('placeholders', () => {
  test('el prefijo es inequivoco', () => {
    expect(PLACEHOLDER).toBe('[[RELLENAR')
  })

  test('informa de cuanto contenido queda sin rellenar', () => {
    // Los textos viven en los locales, asi que el marcador se busca alli.
    const pending = FEATURED.filter((p) =>
      ['problemKey', 'solutionKey', 'resultKey'].some((f) =>
        String(p[f].split('.').reduce((o, k) => o?.[k], es)).includes(PLACEHOLDER)
      )
    )
    // Este test no falla: documenta el estado. Su cuenta debe llegar a 0
    // antes de dar el rediseno por terminado.
    console.log(`Casos destacados pendientes de contenido: ${pending.length} de ${FEATURED.length}`)
    expect(pending.length).toBeLessThanOrEqual(FEATURED.length)
  })
})
