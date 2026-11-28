import { describe, test, expect } from 'vitest'
import { ofuscar, OPCIONES } from './obfuscate.js'

const ORIGINAL = `
function saludoSecreto(nombre) {
  const plantilla = 'hola, ' + nombre
  return plantilla.toUpperCase()
}
`

describe('ofuscar', () => {
  test('borra los nombres de dentro y las cadenas del original', () => {
    const salida = ofuscar(`(function () { ${ORIGINAL} return saludoSecreto('x') })()`)
    expect(salida).not.toContain('saludoSecreto')
    expect(salida).not.toContain('plantilla')
    expect(salida).not.toContain('hola, ')
  })

  test('el codigo sigue haciendo lo mismo', () => {
    const salida = ofuscar(ORIGINAL)
    const resultado = new Function(`${salida}; return saludoSecreto('jhafet')`)()
    expect(resultado).toBe('HOLA, JHAFET')
  })

  test('no infla el codigo: sin aplanado de flujo ni codigo muerto', () => {
    expect(OPCIONES.controlFlowFlattening).toBe(false)
    expect(OPCIONES.deadCodeInjection).toBe(false)
  })

  test('no duplica lo que ya hace src/security/devtools.js', () => {
    expect(OPCIONES.debugProtection).toBe(false)
    expect(OPCIONES.disableConsoleOutput).toBe(false)
  })
})
