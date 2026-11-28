import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiCopy } from 'react-icons/fi'
import './contact.css'

const CopyEmail = ({ address }) => {
  const { t } = useTranslation()
  const [estado, setEstado] = useState('')

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(address)
      setEstado(t('contact.copied'))
    } catch {
      // Sin permiso o sin API: la direccion esta a la vista y el enlace funciona.
      setEstado(t('contact.copyFailed'))
    }
    setTimeout(() => setEstado(''), 2400)
  }

  return (
    <div className="copy-email">
      <a className="copy-email__address" href={`mailto:${address}`}>{address}</a>

      <button type="button" className="copy-email__btn" onClick={copiar}>
        <FiCopy aria-hidden="true" /> {t('contact.copy')}
      </button>

      <span className="copy-email__state" aria-live="polite">{estado}</span>
    </div>
  )
}

export default CopyEmail
