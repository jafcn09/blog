const SILENCIADAS = ['log', 'warn', 'error', 'debug', 'info', 'table', 'dir']
const INSPECCION = ['i', 'j', 'c']
const FUENTE = ['u', 's']

const esAtajoProhibido = (evento) => {
  if (evento.key === 'F12') return true

  const tecla = evento.key.toLowerCase()
  const comando = evento.ctrlKey || evento.metaKey

  if (comando && evento.shiftKey && INSPECCION.includes(tecla)) return true
  if (evento.metaKey && evento.altKey && INSPECCION.includes(tecla)) return true
  if (comando && !evento.shiftKey && FUENTE.includes(tecla)) return true

  return false
}

export const blindar = () => {
  const originales = {}
  SILENCIADAS.forEach((metodo) => {
    originales[metodo] = console[metodo]
    console[metodo] = () => {}
  })

  const bloquear = (evento) => evento.preventDefault()
  const alPulsar = (evento) => {
    if (esAtajoProhibido(evento)) evento.preventDefault()
  }

  document.addEventListener('contextmenu', bloquear)
  document.addEventListener('keydown', alPulsar)

  const vigilante = setInterval(() => {
    const inicio = performance.now()
    debugger
    if (performance.now() - inicio > 100) console.clear()
  }, 1000)

  return () => {
    SILENCIADAS.forEach((metodo) => {
      console[metodo] = originales[metodo]
    })
    document.removeEventListener('contextmenu', bloquear)
    document.removeEventListener('keydown', alPulsar)
    clearInterval(vigilante)
  }
}
