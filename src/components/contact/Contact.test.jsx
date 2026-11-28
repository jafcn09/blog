import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react'
import emailjs from '@emailjs/browser'
import i18n from '../../i18n/i18n'
import { ThemeContext } from '../../context/ThemeContext'
import Contact from './Contact'

beforeEach(async () => {
  vi.restoreAllMocks()
  vi.stubEnv('VITE_RECAPTCHA_SITE_KEY', '')
  await i18n.changeLanguage('es')
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

const rellenar = (correo, mensaje) => {
  fireEvent.change(document.querySelector('input[type="email"]'), { target: { value: correo } })
  fireEvent.change(document.querySelector('textarea'), { target: { value: mensaje } })
}

describe('Contact', () => {
  test('pide dos campos visibles, no cuatro', () => {
    render(<Contact />)
    const visibles = [...document.querySelectorAll('.contact__form input, .contact__form textarea')]
      .filter((c) => c.type !== 'hidden')
    expect(visibles).toHaveLength(2)
  })

  test('exige cinco caracteres sin contar espacios al inicio o al final', async () => {
    const envio = vi.spyOn(emailjs, 'sendForm').mockResolvedValue({ status: 200 })
    render(<Contact />)
    const mensaje = screen.getByRole('textbox', { name: i18n.t('contact.form.message') })
    const form = document.querySelector('.contact__form')
    expect(mensaje).toHaveAttribute('minlength', '5')

    rellenar('hola@ejemplo.com', '  Hola  ')
    fireEvent.submit(form)
    expect(mensaje).toHaveAccessibleDescription(i18n.t('contact.errors.messageTooShort'))
    expect(envio).not.toHaveBeenCalled()

    fireEvent.change(mensaje, { target: { value: '👍👍👍👍' } })
    fireEvent.submit(form)
    expect(envio).not.toHaveBeenCalled()

    fireEvent.change(mensaje, { target: { value: 'Hola!' } })
    fireEvent.submit(form)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(i18n.t('contact.sent')))
    expect(envio).toHaveBeenCalledOnce()
  })

  test('no pide asunto', () => {
    render(<Contact />)
    expect(document.body.textContent.toLowerCase()).not.toContain('asunto')
  })

  test('declara que pasa despues de enviar', () => {
    render(<Contact />)
    expect(document.body.textContent).toMatch(/24\s*h/i)
  })

  test('avisa del correo mal escrito sin borrar lo ya escrito', () => {
    render(<Contact />)
    rellenar('no-es-un-correo', 'Hola')
    fireEvent.blur(document.querySelector('input[type="email"]'))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(document.querySelector('textarea').value).toBe('Hola')
  })

  test('el aviso desaparece al corregirlo', () => {
    render(<Contact />)
    const correo = document.querySelector('input[type="email"]')
    fireEvent.change(correo, { target: { value: 'mal' } })
    fireEvent.blur(correo)
    expect(screen.queryByRole('alert')).not.toBeNull()
    fireEvent.change(correo, { target: { value: 'bien@ejemplo.com' } })
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test('un intento vacío identifica por separado los dos campos obligatorios', () => {
    const envio = vi.spyOn(emailjs, 'sendForm')
    render(<Contact />)
    fireEvent.submit(document.querySelector('.contact__form'))

    const correo = screen.getByRole('textbox', { name: i18n.t('contact.form.email') })
    const mensaje = screen.getByRole('textbox', { name: i18n.t('contact.form.message') })
    expect(correo).toHaveAccessibleDescription(i18n.t('contact.errors.emailRequired'))
    expect(mensaje).toHaveAccessibleDescription(i18n.t('contact.errors.messageRequired'))
    expect(correo).toHaveAttribute('aria-invalid', 'true')
    expect(mensaje).toHaveAttribute('aria-invalid', 'true')

    fireEvent.change(correo, { target: { value: 'bien@ejemplo.com' } })
    expect(correo).toHaveAttribute('aria-invalid', 'false')
    expect(mensaje).toHaveAttribute('aria-invalid', 'true')
    expect(envio).not.toHaveBeenCalled()
  })

  test('los mensajes de validacion pasan por i18n', async () => {
    await i18n.changeLanguage('en')
    render(<Contact />)
    const correo = document.querySelector('input[type="email"]')
    fireEvent.change(correo, { target: { value: 'mal' } })
    fireEvent.blur(correo)
    expect(screen.getByRole('alert').textContent).not.toMatch(/requerido|válido/)
    await i18n.changeLanguage('es')
  })

  test.each(['es', 'en'])('si EmailJS devuelve 412 conserva el borrador y ofrece el correo (%s)', async (idioma) => {
    await i18n.changeLanguage(idioma)
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(emailjs, 'sendForm').mockRejectedValue({ status: 412, text: 'Precondition failed' })
    render(<Contact />)
    rellenar('hola@ejemplo.com', 'Un mensaje largo que no quiero volver a escribir')
    fireEvent.submit(document.querySelector('.contact__form'))
    await waitFor(() => expect(screen.getByRole('button', { name: i18n.t('contact.form.submit') })).toBeEnabled())
    expect(document.querySelector('textarea')).toHaveValue('Un mensaje largo que no quiero volver a escribir')
    expect(document.querySelector('input[type="email"]')).toHaveValue('hola@ejemplo.com')
    expect(screen.getByRole('status')).toHaveTextContent(i18n.t('contact.failed'))
    expect(screen.getByRole('link', { name: i18n.t('contact.emailFallback') })).toHaveAttribute('href', expect.stringMatching(/^mailto:/))
    expect(log).toHaveBeenCalledWith('[EmailJS]', 412, 'Precondition failed')
  })

  test('activa los controles del SDK y conserva el borrador si se alcanza el límite', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const envio = vi.spyOn(emailjs, 'sendForm').mockRejectedValue({ status: 429 })
    render(<Contact />)
    rellenar('hola@ejemplo.com', 'Hola!')
    const form = document.querySelector('.contact__form')
    fireEvent.submit(form)

    expect(envio).toHaveBeenCalledWith(expect.any(String), expect.any(String), form, expect.objectContaining({
      blockHeadless: true,
      limitRate: { id: 'portfolio-contact', throttle: 1000 },
    }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(i18n.t('contact.rateLimited')))
    expect(document.querySelector('textarea')).toHaveValue('Hola!')
  })

  test.each([
    ['test-site-key', false],
    ['6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI', true],
  ])('reCAPTCHA con clave %s exige el token y distingue la casilla de prueba', async (siteKey, dePrueba) => {
    vi.stubEnv('VITE_RECAPTCHA_SITE_KEY', siteKey)
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    const respuesta = document.createElement('textarea')
    respuesta.name = 'g-recaptcha-response'
    respuesta.hidden = true
    const renderCaptcha = vi.fn((host) => {
      host.append(respuesta)
      return 0
    })
    const reset = vi.fn(() => { respuesta.value = '' })
    vi.stubGlobal('grecaptcha', { render: renderCaptcha, reset, getResponse: () => respuesta.value })
    const envio = vi.spyOn(emailjs, 'sendForm').mockImplementation((_servicio, _plantilla, form) => {
      expect(new FormData(form).get('g-recaptcha-response')).toBe('token-de-prueba')
      return Promise.resolve({ status: 200 })
    })

    render(<ThemeContext.Provider value={{ isDark: true }}><Contact /></ThemeContext.Provider>)
    rellenar('hola@ejemplo.com', 'Hola!')
    const form = document.querySelector('.contact__form')
    fireEvent.submit(form)
    expect(envio).not.toHaveBeenCalled()
    expect(screen.getByText(i18n.t('contact.captchaRequired'))).toBeInTheDocument()

    await waitFor(() => expect(renderCaptcha).toHaveBeenCalledWith(expect.any(HTMLElement), expect.objectContaining({
      sitekey: siteKey, theme: 'dark', size: 'compact',
    })))
    const [, opciones] = renderCaptcha.mock.calls[0]
    respuesta.value = 'token-de-prueba'
    act(() => opciones.callback())
    expect(screen.queryByText(i18n.t('contact.captchaRequired'))).toBeNull()
    fireEvent.submit(form)

    if (dePrueba) {
      expect(screen.getByText(i18n.t('contact.captchaTest'))).toBeInTheDocument()
      expect(envio).not.toHaveBeenCalled()
      return
    }

    await waitFor(() => expect(screen.getByText(i18n.t('contact.sent'))).toBeInTheDocument())
    expect(envio).toHaveBeenCalledOnce()
    expect(reset).toHaveBeenCalledWith(0)
    expect(respuesta.value).toBe('')
  })

  test.each([
    ['es', 'Enviando…', 'Mensaje enviado. Te respondo pronto.'],
    ['en', 'Sending…', 'Message sent. I’ll get back to you soon.'],
  ])('confirma el envío junto al formulario cuando termina (%s)', async (idioma, enviando, confirmacion) => {
    await i18n.changeLanguage(idioma)
    let resolver
    vi.spyOn(emailjs, 'sendForm').mockImplementation(() => new Promise((resolve) => { resolver = resolve }))
    render(<Contact />)
    rellenar('hola@ejemplo.com', 'Hola!')
    fireEvent.submit(document.querySelector('.contact__form'))
    expect(screen.getByRole('button', { name: enviando })).toBeDisabled()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()

    resolver({ status: 200 })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(confirmacion))
    expect(document.querySelector('textarea')).toHaveValue('')

    rellenar('hola@ejemplo.com', 'Otro mensaje')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  test('manda name y subject ocultos para no romper la plantilla de EmailJS', () => {
    render(<Contact />)
    for (const campo of ['name', 'subject'])
      expect(document.querySelector(`input[type="hidden"][name="${campo}"]`), campo).not.toBeNull()
  })

  test('no repite los canales que ya estan en el hero', () => {
    render(<Contact />)
    expect(document.querySelector('.contact__channels')).toBeNull()
    expect(document.body.innerHTML).not.toMatch(/linkedin\.com|github\.com/i)
  })

  test('no escribe la direccion de correo en texto plano', () => {
    render(<Contact />)
    expect(document.body.textContent).not.toContain('@outlook.es')
  })
})

describe('Contact: formalidad y campos', () => {
  test('el titulo no es coloquial', () => {
    render(<Contact />)
    expect(document.querySelector('.contact__title').textContent).not.toMatch(/hablemos|let'?s talk/i)
  })

  test('el mensaje es obligatorio, no opcional', () => {
    render(<Contact />)
    const etiqueta = [...document.querySelectorAll('.contact__field > span')]
      .find((s) => /mensaje|message/i.test(s.textContent))
    expect(etiqueta.textContent).not.toMatch(/opcional|optional/i)
  })

  test('enviar sin mensaje avisa y no manda nada', async () => {
    const envio = vi.spyOn(emailjs, 'sendForm').mockResolvedValue({ status: 200 })
    render(<Contact />)
    fireEvent.change(document.querySelector('input[type="email"]'), { target: { value: 'a@b.com' } })
    fireEvent.submit(document.querySelector('.contact__form'))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(envio).not.toHaveBeenCalled()
  })

  test('los dos campos se marcan como requeridos para el navegador', () => {
    render(<Contact />)
    expect(document.querySelector('input[type="email"]').required).toBe(true)
    expect(document.querySelector('textarea').required).toBe(true)
  })
})
