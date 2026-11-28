import React from 'react'
import './footer.css'
import { useTranslation } from 'react-i18next'

const Footer = () => {
  const { t } = useTranslation()

  return (
    <footer className='footer'>
      <div className='container footer__container'>
        <div className='footer__copyright'>
          <small>{t('footer.copyright', { year: new Date().getFullYear() })}</small>
        </div>
      </div>
    </footer>
  )
}

export default Footer