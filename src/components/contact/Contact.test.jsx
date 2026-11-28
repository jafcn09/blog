import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import emailjs from '@emailjs/browser'
import i18n from '../../i18n/i18n'
import Contact from './Contact'

beforeEach(async () => {
  vi.restoreAllMocks()
  await i18n.changeLanguage('es')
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

  test('no exige una longitud minima de mensaje', () => {
    render(<Contact />)
    expect(document.querySelector('textarea').getAttribute('minLength')).toBeNull()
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

  test('los mensajes de validacion pasan por i18n', async () => {
    await i18n.changeLanguage('en')
    render(<Contact />)
    const correo = document.querySelector('input[type="email"]')
    fireEvent.change(correo, { target: { value: 'mal' } })
    fireEvent.blur(correo)
    expect(screen.getByRole('alert').textContent).not.toMatch(/requerido|válido/)
    await i18n.changeLanguage('es')
  })

  test('si el envio falla, el mensaje no se pierde', async () => {
    vi.spyOn(emailjs, 'sendForm').mockRejectedValue(new Error('caido'))
    render(<Contact />)
    rellenar('hola@ejemplo.com', 'Un mensaje largo que no quiero volver a escribir')
    fireEvent.submit(document.querySelector('.contact__form'))
    await waitFor(() =>
      expect(document.querySelector('textarea').value)
        .toBe('Un mensaje largo que no quiero volver a escribir'))
  })

  test('si el envio funciona, el formulario se vacia', async () => {
    vi.spyOn(emailjs, 'sendForm').mockResolvedValue({ status: 200 })
    render(<Contact />)
    rellenar('hola@ejemplo.com', 'Hola')
    fireEvent.submit(document.querySelector('.contact__form'))
    await waitFor(() => expect(document.querySelector('textarea').value).toBe(''))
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
