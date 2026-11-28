import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import JavaScriptObfuscator from 'javascript-obfuscator'

export const OPCIONES = {
  compact: true,
  simplify: true,
  identifierNamesGenerator: 'mangled-shuffled',
  renameGlobals: false,
  stringArray: true,
  stringArrayEncoding: ['base64'],
  stringArrayThreshold: 0.75,
  selfDefending: true,
  splitStrings: false,
  controlFlowFlattening: false,
  deadCodeInjection: false,
  debugProtection: false,
  disableConsoleOutput: false,
  unicodeEscapeSequence: false,
  sourceMap: false,
  log: false,
}

export const ofuscar = (codigo) =>
  JavaScriptObfuscator.obfuscate(codigo, OPCIONES).getObfuscatedCode()

const archivosJs = (dir) =>
  readdirSync(dir).flatMap((nombre) => {
    const ruta = join(dir, nombre)
    if (statSync(ruta).isDirectory()) return archivosJs(ruta)
    return ruta.endsWith('.js') ? [ruta] : []
  })

const kb = (n) => (n / 1024).toFixed(1) + ' kB'

const ofuscarDist = (dir = 'dist') => {
  const archivos = archivosJs(dir)

  if (archivos.length === 0) {
    console.error(`No hay JavaScript en ${dir}/. Ejecuta primero: npm run build`)
    process.exit(1)
  }

  for (const ruta of archivos) {
    const antes = readFileSync(ruta, 'utf8')
    const despues = ofuscar(antes)
    writeFileSync(ruta, despues, 'utf8')
    console.log(`ofuscado ${ruta}: ${kb(antes.length)} -> ${kb(despues.length)}`)
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) ofuscarDist()
