import React from 'react'
import { useTranslation } from 'react-i18next'
import { FiArrowUp } from 'react-icons/fi'
import { openPreferences } from '../cookies/consent'
import './footer.css'

const Footer = () => {
  const { t } = useTranslation()

  return (
    <footer className="footer">
      <div className="container footer__container">
        <small>{t('footer.copyright', { year: new Date().getFullYear() })}</small>

        <button type="button" className="footer__link" onClick={openPreferences}>
          {t('cookies.prefs.title')}
        </button>

        <a className="footer__top" href="#hero">
          {t('footer.backToTop')} <FiArrowUp aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}

export default Footer
