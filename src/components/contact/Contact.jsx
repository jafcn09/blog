import Section from '../common/Section'
import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import emailjs from '@emailjs/browser'
import { FiAlertCircle, FiCheck, FiSend } from 'react-icons/fi'
import ContactCaptcha from './ContactCaptcha'
import './contact.css'

const EMAIL = 'jafetcanepa@outlook.es'
const SERVICE = 'service_7uadp3c'
const TEMPLATE = 'template_wl2oxst'
const PUBLIC_KEY = 'rKdDYi8Syd7A5ptpC'
const CAPTCHA_TEST_SITE_KEY = '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI'
const MINIMO_MENSAJE = 5
const EMAIL_OPTIONS = {
  publicKey: PUBLIC_KEY,
  blockHeadless: true,
  limitRate: { id: 'portfolio-contact', throttle: 1000 },
}

const esCorreo = (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim())

const validarCorreo = (valor) => {
  if (!valor.trim()) return 'emailRequired'
  return esCorreo(valor) ? '' : 'emailInvalid'
}

const validarMensaje = (valor) => {
  const mensaje = valor.trim()
  if (!mensaje) return 'messageRequired'
  return [...mensaje].length >= MINIMO_MENSAJE ? '' : 'messageTooShort'
}

const Contact = () => {
  const { t } = useTranslation()
  const captchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY?.trim()
  const form = useRef()
  const captcha = useRef(null)
  const [correo, setCorreo] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [resultado, setResultado] = useState(null)
  const captchaDePrueba = captchaSiteKey === CAPTCHA_TEST_SITE_KEY
  const confirmarCaptcha = useCallback(() => {
    setResultado((previo) => previo === 'captchaRequired' ? null : previo)
  }, [])

  const actualizarError = (campo, mensaje) => {
    setErrores((anteriores) => ({ ...anteriores, [campo]: mensaje }))
  }

  const enviar = async (event) => {
    event.preventDefault()
    if (enviando) return
    setResultado(null)

    const fallos = { correo: validarCorreo(correo), mensaje: validarMensaje(mensaje) }
    setErrores(fallos)
    if (fallos.correo || fallos.mensaje) return

    if (captchaSiteKey && !captcha.current?.getResponse()) {
      setResultado('captchaRequired')
      return
    }

    if (captchaDePrueba) {
      setResultado('captchaTest')
      return
    }

    setEnviando(true)
    try {
      await emailjs.sendForm(SERVICE, TEMPLATE, form.current, EMAIL_OPTIONS)

      setCorreo('')
      setMensaje('')
      setErrores({})
      setResultado('sent')
    } catch (respuesta) {
      if (import.meta.env.DEV) {
        console.error('[EmailJS]', respuesta?.status ?? '', respuesta?.text ?? respuesta?.message ?? String(respuesta))
      }
      setResultado(respuesta?.status === 429 ? 'rateLimited' : 'failed')
    } finally {
      captcha.current?.reset()
      setEnviando(false)
    }
  }

  return (
    <Section id="contact" className="contact" forma="lista" bloques={4}>
      <div className="container">
        <div className="contact__head">
          <span className="contact__label">{t('contact.label')}</span>
          <h2 className="contact__title" data-reveal="text">{t('contact.title')}</h2>
        </div>

        <div className="contact__grid">
          <form
            ref={form}
            className="contact__form"
            onSubmit={enviar}
            noValidate
          >

            <input type="hidden" name="name" value={correo || EMAIL} readOnly />
            <input type="hidden" name="subject" value={t('contact.subjectDefault')} readOnly />

            <label className="contact__field">
              <span>{t('contact.form.email')} <span className="contact__required" aria-hidden="true">*</span></span>
              <input
                type="email"
                name="u_email"
                value={correo}
                disabled={enviando}
                required
                aria-invalid={Boolean(errores.correo)}
                aria-describedby={errores.correo ? 'contact-email-error' : undefined}
                onChange={(e) => {
                  setCorreo(e.target.value)
                  setResultado(null)
                  actualizarError('correo', '')
                }}
                onBlur={() => actualizarError('correo', validarCorreo(correo))}
              />
            </label>

            {errores.correo && <p id="contact-email-error" className="contact__error" role="alert">{t(`contact.errors.${errores.correo}`)}</p>}

            <label className="contact__field">
              <span>{t('contact.form.message')} <span className="contact__required" aria-hidden="true">*</span></span>
              <textarea
                name="message"
                rows="5"
                minLength={MINIMO_MENSAJE}
                value={mensaje}
                disabled={enviando}
                required
                aria-invalid={Boolean(errores.mensaje)}
                aria-describedby={errores.mensaje ? 'contact-message-error' : undefined}
                onChange={(e) => {
                  setMensaje(e.target.value)
                  setResultado(null)
                  actualizarError('mensaje', '')
                }}
                onBlur={() => actualizarError('mensaje', validarMensaje(mensaje))}
              />
            </label>

            {errores.mensaje && <p id="contact-message-error" className="contact__error" role="alert">{t(`contact.errors.${errores.mensaje}`)}</p>}

            {captchaSiteKey && (
              <ContactCaptcha ref={captcha} siteKey={captchaSiteKey} onVerified={confirmarCaptcha} />
            )}

            <div className="contact__actions">
              <button type="submit" className="btn btn--primary" disabled={enviando}>
                <FiSend aria-hidden="true" />
                {enviando ? t('contact.sending') : t('contact.form.submit')}
              </button>

              <div className="contact__status" role="status">
                {resultado === 'sent' && (
                  <p className="contact__feedback contact__success">
                    <FiCheck aria-hidden="true" />
                    {t('contact.sent')}
                  </p>
                )}
                {resultado && resultado !== 'sent' && (
                  <div className="contact__feedback contact__failure">
                    <FiAlertCircle aria-hidden="true" />
                    <div>
                      <p>{t(`contact.${resultado}`)}</p>
                      <a href={`mailto:${EMAIL}`}>{t('contact.emailFallback')}</a>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </form>

          <p className="contact__promise">{t('contact.promise')}</p>
        </div>
      </div>
    </Section>
  )
}

export default Contact
