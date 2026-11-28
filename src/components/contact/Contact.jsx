import React, { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import emailjs from '@emailjs/browser'
import { toast } from 'react-toastify'
import { FiLinkedin, FiGithub, FiSend } from 'react-icons/fi'
import CopyEmail from './CopyEmail'
import './contact.css'

const EMAIL = 'jafetcanepa@outlook.es'
const SERVICE = 'service_sm81xv4'
const TEMPLATE = 'template_dwcwncb'
const PUBLIC_KEY = 'ER0xYYiOmOi6ykGwA'

const esCorreo = (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim())

const Contact = () => {
  const { t } = useTranslation()
  const form = useRef()
  const [correo, setCorreo] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const validar = () => {
    if (!correo.trim()) return t('contact.errors.emailRequired')
    if (!esCorreo(correo)) return t('contact.errors.emailInvalid')
    return ''
  }

  const enviar = async (event) => {
    event.preventDefault()

    const fallo = validar()
    if (fallo) {
      setError(fallo)
      return
    }

    setEnviando(true)
    try {
      await emailjs.sendForm(SERVICE, TEMPLATE, form.current, PUBLIC_KEY)
      // Solo se vacia cuando el envio confirma.
      setCorreo('')
      setMensaje('')
      setError('')
      toast.success(t('contact.sent'))
    } catch {
      // Lo escrito se conserva: perderlo por una caida del servicio seria
      // castigar al visitante por un fallo que no es suyo.
      toast.error(t('contact.failed'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section id="contact" className="contact">
      <div className="container">
        <div className="contact__head">
          <span className="contact__label">{t('contact.label')}</span>
          <h2 className="contact__title">{t('contact.title')}</h2>
        </div>

        <div className="contact__grid">
          <div className="contact__direct">
            <p className="contact__tier">{t('contact.tiers.instant')}</p>
            <CopyEmail address={EMAIL} />

            <p className="contact__tier">{t('contact.tiers.channel')}</p>
            <div className="contact__channels">
              <a href="https://www.linkedin.com/in/jafetcanepa/" target="_blank" rel="noreferrer">
                <FiLinkedin aria-hidden="true" /> LinkedIn
              </a>
              <a href="https://github.com/jafcn09" target="_blank" rel="noreferrer">
                <FiGithub aria-hidden="true" /> GitHub
              </a>
            </div>
          </div>

          <form ref={form} className="contact__form" onSubmit={enviar} noValidate>
            <p className="contact__tier">{t('contact.tiers.form')}</p>

            {/* La plantilla de EmailJS espera name y subject: se mandan con un
                valor por defecto en lugar de pedirselos al visitante. */}
            <input type="hidden" name="name" value={correo || EMAIL} readOnly />
            <input type="hidden" name="subject" value={t('contact.subjectDefault')} readOnly />

            <label className="contact__field">
              <span>{t('contact.form.email')}</span>
              <input
                type="email"
                name="u_email"
                value={correo}
                disabled={enviando}
                aria-invalid={Boolean(error)}
                onChange={(e) => { setCorreo(e.target.value); if (error) setError('') }}
                onBlur={() => setError(validar())}
              />
            </label>

            {error && <p className="contact__error" role="alert">{error}</p>}

            <label className="contact__field">
              <span>{t('contact.form.message')}</span>
              <textarea
                name="message"
                rows="5"
                value={mensaje}
                disabled={enviando}
                onChange={(e) => setMensaje(e.target.value)}
              />
            </label>

            <button type="submit" className="btn btn--primary" disabled={enviando}>
              <FiSend aria-hidden="true" />
              {enviando ? t('contact.sending') : t('contact.form.submit')}
            </button>

            <p className="contact__promise">{t('contact.promise')}</p>
          </form>
        </div>
      </div>
    </section>
  )
}

export default Contact
