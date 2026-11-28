import React, { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { MdClose } from 'react-icons/md'
import { FiArrowRight } from 'react-icons/fi'
import ThemeLangControls from '../common/ThemeLangControls'
import './topbar.css'

const MobileMenu = ({ sections, onClose }) => {
  const { t } = useTranslation()
  const panel = useRef(null)

  useEffect(() => {
    panel.current?.focus()

    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)

    const previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previo
    }
  }, [onClose])

  return (
    <div
      ref={panel}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={t('nav.label')}
      className="menu"
    >
      <div className="menu__bar">
        <span className="menu__name">Jhafet Cánepa</span>
        <button className="menu__close" onClick={onClose} aria-label={t('work.close')}>
          <MdClose />
        </button>
      </div>

      <nav className="menu__list">
        {sections.map((id) => (
          <a key={id} className="menu__link" href={`#${id}`} onClick={onClose}>
            {t(`nav.${id}`)}
            <FiArrowRight aria-hidden="true" />
          </a>
        ))}
      </nav>

      <div className="menu__foot">
        <a className="btn btn--primary menu__cta" href="#contact" onClick={onClose}>
          {t('hero.cta.talk')}
        </a>
        <div className="menu__controls">
          <ThemeLangControls prefix="menu" />
        </div>
      </div>
    </div>
  )
}

export default MobileMenu
