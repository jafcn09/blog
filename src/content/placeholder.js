import { PLACEHOLDER } from './projects'

export const isPlaceholder = (value) => String(value).includes(PLACEHOLDER)

// En desarrollo el marcador se muestra crudo, para que no pase desapercibido.
// En produccion se oculta: un visitante no debe leer instrucciones internas.
export const display = (value, fallback = '') =>
  isPlaceholder(value) ? (import.meta.env.DEV ? value : fallback) : value
