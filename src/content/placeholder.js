import { PLACEHOLDER } from './projects'

export const isPlaceholder = (value) => String(value).includes(PLACEHOLDER)

export const display = (value, fallback = '') =>
  isPlaceholder(value) ? (import.meta.env.DEV ? value : fallback) : value
