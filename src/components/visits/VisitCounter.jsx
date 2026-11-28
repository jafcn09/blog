import React, { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { FiEye } from 'react-icons/fi'
import './visits.css'

// El contador vive en un servicio externo, no en el navegador: asi sobrevive a
// que alguien borre su cache, que es justo lo que se pedia.
const BASE = 'https://abacus.jasoncameron.dev'
const NS = 'jafcn09-portafolio'
const KEY = 'visitas'
const SESSION = 'visit-counted'

const yaContado = () => {
  try {
    return sessionStorage.getItem(SESSION) === '1'
  } catch {
    return false
  }
}

const marcarContado = () => {
  try {
    sessionStorage.setItem(SESSION, '1')
  } catch {
    // Sin sessionStorage se contara otra vez; es preferible a no contar nunca.
  }
}

const VisitCounter = () => {
  const { t, i18n } = useTranslation()
  const [total, setTotal] = useState(null)
  const pedido = useRef(false)

  useEffect(() => {
    // StrictMode monta dos veces en desarrollo: sin esto se contaria doble.
    if (pedido.current) return
    pedido.current = true

    const contar = yaContado()
    const url = `${BASE}/${contar ? 'get' : 'hit'}/${NS}/${KEY}`

    let vivo = true
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        if (!vivo || typeof data?.value !== 'number') return
        if (!contar) marcarContado()
        setTotal(data.value)
      })
      .catch(() => {
        // Sin cifra fiable no se pinta nada: un contador roto resta mas de lo
        // que suma un contador ausente.
      })

    return () => { vivo = false }
  }, [])

  if (total === null) return null

  const cifra = new Intl.NumberFormat(i18n.resolvedLanguage).format(total)

  return (
    <p className="visits" aria-label={t('visits.aria', { count: total })}>
      <span className="visits__icon" aria-hidden="true"><FiEye /></span>
      <span className="visits__body">
        <span className="visits__count">{cifra}</span>
        <span className="visits__label">{t('visits.label')}</span>
      </span>
    </p>
  )
}

export default VisitCounter
