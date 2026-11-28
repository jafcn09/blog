const KEY = 'cookie-consent'

export const DEFAULTS = { essential: true, analytics: false }

// Evento propio para que el pie pueda reabrir las preferencias sin que los dos
// componentes tengan que conocerse.
export const OPEN_PREFERENCES = 'cookies:open'

export const readConsent = () => {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    return { ...DEFAULTS, ...JSON.parse(raw) }
  } catch {
    // Sin almacenamiento o con un valor corrupto: se trata como "sin decidir".
    return null
  }
}

export const saveConsent = (prefs) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...DEFAULTS, ...prefs }))
  } catch {
    // La eleccion vale para esta sesion aunque no se pueda persistir.
  }
}

export const openPreferences = () => {
  window.dispatchEvent(new CustomEvent(OPEN_PREFERENCES))
}
