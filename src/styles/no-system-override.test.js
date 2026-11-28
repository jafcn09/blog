import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const index = readFileSync('src/index.css', 'utf8')

// Lo que index.css declara DESPUES de sus @import compite con el sistema y gana
// por orden. Ya mordio tres veces: body, .container y h1. Esta guarda cierra la
// clase entera en lugar de perseguir casos.
const afterImports = index.slice(index.lastIndexOf('@import'))

const OWNED_SELECTORS = [
  ['body', /^\s*body\s*[,{]/m],
  ['section', /^\s*section\s*[,{]/m],
  ['.container', /^\s*\.container\s*[,{]/m],
  ['.prose', /^\s*\.prose\s*[,{]/m],
  ['h1', /^\s*h1\s*[,{]/m],
  ['h2', /^\s*h2\s*[,{]/m],
  ['h3', /^\s*h3\s*[,{]/m],
  ['.btn', /^\s*\.btn\s*[,{]/m],
]

describe('index.css no pisa el sistema de diseno', () => {
  test.each(OWNED_SELECTORS)('no redeclara %s', (name, pattern) => {
    expect(pattern.test(afterImports), `${name} pertenece a src/styles`).toBe(false)
  })

  test('no redefine ningun token del sistema', () => {
    const tokens = readFileSync('src/styles/tokens.css', 'utf8')
    const owned = new Set([...tokens.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map((m) => m[1]))
    const redefined = [...afterImports.matchAll(/^\s*(--[\w-]+)\s*:/gm)]
      .map((m) => m[1])
      .filter((t) => owned.has(t))

    expect([...new Set(redefined)], 'tokens.css es el unico dueno del color').toEqual([])
  })
})
