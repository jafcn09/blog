import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import './cookies.css'

const KEY = 'cookie-notice'

const leer = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

const CookieNotice = () => {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(() => leer() !== 'ok')

  if (!visible) return null

  const aceptar = () => {
    try {
      localStorage.setItem(KEY, 'ok')
    } catch {
      // Sin almacenamiento el aviso volvera a salir; es preferible a reventar.
    }
    setVisible(false)
  }

  return (
    <aside className="cookies" role="region" aria-label={t('cookies.label')}>
      <p className="cookies__text">{t('cookies.text')}</p>
      <button type="button" className="btn btn--primary cookies__btn" onClick={aceptar}>
        {t('cookies.accept')}
      </button>
    </aside>
  )
}

export default CookieNotice
