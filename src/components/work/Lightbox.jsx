import { useState, useEffect, useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { MdClose, MdChevronLeft, MdChevronRight } from 'react-icons/md'
import './work.css'

const Lightbox = ({ shots, index = 0, alt, onClose }) => {
  const { t } = useTranslation()
  const [slide, setSlide] = useState({ actual: index, visible: index, anterior: null, lista: true })
  const { actual, anterior, lista } = slide
  const caja = useRef(null)
  const varias = shots.length > 1

  const seleccionar = useCallback((destino) => {
    setSlide((slide) => {
      const actual = destino(slide.actual)
      if (actual === slide.actual) return slide

      return {
        actual,
        visible: slide.visible,
        anterior: actual === slide.visible ? null : slide.visible,
        lista: actual === slide.visible,
      }
    })
  }, [])

  const ir = useCallback((paso) => {
    seleccionar((n) => (n + paso + shots.length) % shots.length)
  }, [seleccionar, shots.length])

  const mostrarCaptura = () => {
    setSlide((slide) => slide.actual === actual ? { ...slide, visible: actual, lista: true } : slide)
  }

  useEffect(() => {
    caja.current?.focus()

    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (!varias) return
      if (event.key === 'ArrowRight') ir(1)
      if (event.key === 'ArrowLeft') ir(-1)
    }

    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [ir, onClose, varias])

  return (
    <div className="lightbox__overlay" onClick={onClose}>
      <div
        ref={caja}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={alt}
        className="lightbox"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="lightbox__bar">
          <button className="lightbox__close" onClick={onClose} aria-label={t('work.close')}>
            <MdClose />
          </button>
        </div>

        <figure className="lightbox__current">
          <img
            key={actual}
            className={anterior === null ? 'lightbox__image' : `lightbox__image ${lista ? 'is-fading-in' : 'is-loading'}`}
            src={shots[actual]}
            alt={`${alt} ${actual + 1}`}
            onLoad={mostrarCaptura}
            onError={mostrarCaptura}
          />
          {anterior !== null && (
            <img className="lightbox__previous" src={shots[anterior]} alt="" aria-hidden="true" />
          )}
        </figure>

        {varias && (
          <>
            <div className="lightbox__controls">
              <button
                className="lightbox__nav lightbox__nav--prev"
                onClick={() => ir(-1)}
                aria-label={t('work.previous')}
              >
                <MdChevronLeft />
              </button>

              <p className="lightbox__counter">
                {actual + 1} / {shots.length}
              </p>

              <button
                className="lightbox__nav lightbox__nav--next"
                onClick={() => ir(1)}
                aria-label={t('work.next')}
              >
                <MdChevronRight />
              </button>
            </div>

            <div className="lightbox__thumbs">
              {shots.map((shot, n) => (
                <button
                  key={shot}
                  className={`lightbox__thumb ${n === actual ? 'is-current' : ''}`}
                  onClick={() => seleccionar(() => n)}
                  aria-label={`${alt} ${n + 1}`}
                  aria-current={n === actual}
                >
                  <img src={shot} alt="" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Lightbox
