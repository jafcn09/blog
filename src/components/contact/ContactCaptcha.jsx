import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../../context/ThemeContext'

let carga

const cargarRecaptcha = () => {
  if (window.grecaptcha?.render) return Promise.resolve(window.grecaptcha)
  if (carga) return carga

  carga = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://www.recaptcha.net/recaptcha/api.js?onload=portfolioRecaptchaReady&render=explicit'
    script.async = true
    script.onerror = () => {
      delete window.portfolioRecaptchaReady
      script.remove()
      carga = null
      reject(new Error('reCAPTCHA script failed to load'))
    }
    window.portfolioRecaptchaReady = () => {
      delete window.portfolioRecaptchaReady
      resolve(window.grecaptcha)
    }
    document.head.append(script)
  })

  return carga
}

const ContactCaptcha = ({ ref, siteKey, onVerified }) => {
  const { t } = useTranslation()
  const { isDark } = useTheme()
  const region = useRef(null)
  const contenedor = useRef(null)
  const widget = useRef(null)
  const [estado, setEstado] = useState('loading')
  const [intento, setIntento] = useState(0)
  const [visible, setVisible] = useState(typeof IntersectionObserver !== 'function')

  useImperativeHandle(ref, () => ({
    getResponse: () => estado === 'ready' ? widget.current?.api.getResponse(widget.current.id) ?? '' : '',
    reset: () => widget.current?.api.reset(widget.current.id),
  }), [estado])

  useEffect(() => {
    if (visible) return

    const observer = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) setVisible(true)
    }, { rootMargin: '200px' })
    observer.observe(region.current)
    return () => observer.disconnect()
  }, [visible])

  useEffect(() => {
    if (!visible) return

    const nodo = contenedor.current
    const compacto = window.matchMedia('(max-width: 380px)')
    let activo = true

    const limpiar = () => {
      if (widget.current) widget.current.api.reset(widget.current.id)
      widget.current = null
      nodo.replaceChildren()
    }

    const mostrarError = () => {
      if (activo) setEstado('failed')
    }

    const mostrar = async () => {
      try {
        const api = await cargarRecaptcha()
        if (!activo) return

        limpiar()
        const host = document.createElement('div')
        nodo.append(host)
        const id = api.render(host, {
          sitekey: siteKey,
          theme: isDark ? 'dark' : 'light',
          size: compacto.matches ? 'compact' : 'normal',
          callback: onVerified,
          'error-callback': mostrarError,
        })
        widget.current = { api, id }
        setEstado('ready')
      } catch {
        mostrarError()
      }
    }

    mostrar()
    compacto.addEventListener('change', mostrar)
    return () => {
      activo = false
      compacto.removeEventListener('change', mostrar)
      limpiar()
    }
  }, [intento, isDark, onVerified, siteKey, visible])

  return (
    <div className="contact__captcha" ref={region}>
      <div ref={contenedor} />
      {estado === 'loading' && <p role="status">{t('contact.captchaLoading')}</p>}
      {estado === 'failed' && (
        <div>
          <p className="contact__error" role="alert">{t('contact.captchaFailed')}</p>
          <button type="button" className="btn btn--ghost" onClick={() => {
            setEstado('loading')
            setIntento((n) => n + 1)
          }}>
            {t('contact.captchaRetry')}
          </button>
        </div>
      )}
    </div>
  )
}

export default ContactCaptcha
