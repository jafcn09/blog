import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { MdClose } from 'react-icons/md'
import { FiLock, FiBarChart2 } from 'react-icons/fi'
import { DEFAULTS, OPEN_PREFERENCES, readConsent, saveConsent } from './consent'
import './cookies.css'

const CookieNotice = () => {
  const { t } = useTranslation()
  const [decidido, setDecidido] = useState(() => readConsent() !== null)
  const [abierto, setAbierto] = useState(false)
  const [prefs, setPrefs] = useState(() => readConsent() ?? DEFAULTS)
  const panel = useRef(null)

  // El pie reabre las preferencias sin que los dos componentes se conozcan.
  useEffect(() => {
    const abrir = () => setAbierto(true)
    window.addEventListener(OPEN_PREFERENCES, abrir)
    return () => window.removeEventListener(OPEN_PREFERENCES, abrir)
  }, [])

  useEffect(() => {
    if (!abierto) return
    panel.current?.focus()
    const onKey = (e) => { if (e.key === 'Escape') setAbierto(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [abierto])

  const decidir = useCallback((valores) => {
    saveConsent(valores)
    setPrefs({ ...DEFAULTS, ...valores })
    setDecidido(true)
    setAbierto(false)
  }, [])

  return (
    <>
      {!decidido && !abierto && (
        <aside className="cookies" role="region" aria-label={t('cookies.label')}>
          <span className="cookies__icon" aria-hidden="true">🍪</span>

          <div className="cookies__body">
            <p className="cookies__title">{t('cookies.title')}</p>
            <p className="cookies__text">{t('cookies.text')}</p>
          </div>

          <div className="cookies__actions">
            <button type="button" className="btn" onClick={() => setAbierto(true)}>
              {t('cookies.configure')}
            </button>
            <button type="button" className="btn btn--primary" onClick={() => decidir(prefs)}>
              {t('cookies.accept')}
            </button>
          </div>
        </aside>
      )}

      {abierto && (
        <div className="prefs__overlay" onClick={() => setAbierto(false)}>
          <div
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="prefs-title"
            className="prefs"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="prefs__close"
              onClick={() => setAbierto(false)}
              aria-label={t('work.close')}
            >
              <MdClose />
            </button>

            <h2 id="prefs-title" className="prefs__title">{t('cookies.prefs.title')}</h2>
            <p className="prefs__intro">{t('cookies.prefs.intro')}</p>

            <div className="prefs__row prefs__row--essential">
              <span className="prefs__row-icon" aria-hidden="true"><FiLock /></span>
              <div>
                <p className="prefs__row-title">{t('cookies.prefs.essential.title')}</p>
                <p className="prefs__row-text">{t('cookies.prefs.essential.text')}</p>
              </div>
              <span className="prefs__always">{t('cookies.prefs.essential.always')}</span>
            </div>

            <label className="prefs__row prefs__row--analytics">
              <span className="prefs__row-icon" aria-hidden="true"><FiBarChart2 /></span>
              <div>
                <p className="prefs__row-title">{t('cookies.prefs.analytics.title')}</p>
                <p className="prefs__row-text">{t('cookies.prefs.analytics.text')}</p>
              </div>
              <input
                type="checkbox"
                className="prefs__switch"
                checked={prefs.analytics}
                onChange={(e) => setPrefs((p) => ({ ...p, analytics: e.target.checked }))}
              />
            </label>

            <div className="prefs__actions">
              <button type="button" className="btn" onClick={() => decidir({ analytics: false })}>
                {t('cookies.prefs.onlyEssential')}
              </button>
              <button type="button" className="btn btn--primary" onClick={() => decidir(prefs)}>
                {t('cookies.prefs.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default CookieNotice
