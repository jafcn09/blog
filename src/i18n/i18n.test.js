import { describe, test, expect } from 'vitest'
import i18n from './i18n'
import es from './locales/es.json'
import en from './locales/en.json'

const flatten = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [`${prefix}${k}`]
  )

describe('i18n', () => {
  test('es y en tienen exactamente las mismas claves', () => {
    const a = flatten(es)
    const b = flatten(en)
    expect(a.filter((k) => !b.includes(k))).toEqual([])
    expect(b.filter((k) => !a.includes(k))).toEqual([])
  })

  test('ninguna traduccion esta vacia', () => {
    for (const [lang, tree] of [['es', es], ['en', en]])
      for (const key of flatten(tree)) {
        const value = key.split('.').reduce((o, k) => o[k], tree)
        expect(typeof value === 'string' ? value.trim() : value, `${lang}:${key}`).not.toBe('')
      }
  })

  test.each(['es-PE', 'es-419', 'en-US', 'en-GB'])(
    'resolvedLanguage normaliza %s a su base',
    async (lng) => {
      await i18n.changeLanguage(lng)
      expect(['es', 'en']).toContain(i18n.resolvedLanguage)
    }
  )

  // i18next fija `language` literal a lo que recibe changeLanguage: es por diseno,
  // y `resolvedLanguage` es la API que resuelve. Lo que hay que impedir es que el
  // codigo de produccion vuelva a leer `language`, que es de donde salia el "ES-PE".
  test('ningun archivo de produccion lee i18n.language', async () => {
    const { readdirSync, readFileSync, statSync } = await import('node:fs')
    const { join } = await import('node:path')

    const walk = (dir) =>
      readdirSync(dir).flatMap((entry) => {
        const full = join(dir, entry)
        if (statSync(full).isDirectory()) return walk(full)
        return /\.jsx?$/.test(full) && !/\.test\./.test(full) ? [full] : []
      })

    const offenders = walk('src').filter((file) =>
      /i18n\s*\.\s*language|\blanguage:\s*i18n/.test(readFileSync(file, 'utf8'))
    )

    expect(offenders, 'usar i18n.resolvedLanguage en su lugar').toEqual([])
  })

  test('resuelve traducciones en los dos idiomas', async () => {
    await i18n.changeLanguage('es')
    expect(i18n.t('preloader.welcome')).toBe('Bienvenido')
    await i18n.changeLanguage('en')
    expect(i18n.t('preloader.welcome')).toBe('Welcome')
  })

  test('interpola el año en el copyright', async () => {
    await i18n.changeLanguage('es')
    expect(i18n.t('footer.copyright', { year: 2026 })).toContain('2026')
  })
})
