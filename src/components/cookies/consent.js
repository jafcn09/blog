const KEY = 'cookie-consent'

export const DEFAULTS = { essential: true, analytics: false }

export const OPEN_PREFERENCES = 'cookies:open'

export const readConsent = () => {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    return { ...DEFAULTS, ...JSON.parse(raw) }
  } catch {
    return null
  }
}

export const saveConsent = (prefs) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...DEFAULTS, ...prefs }))
  } catch {
  }
}

export const openPreferences = () => {
  window.dispatchEvent(new CustomEvent(OPEN_PREFERENCES))
}
