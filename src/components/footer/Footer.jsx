import { useTranslation } from 'react-i18next'
import './footer.css'

const Footer = () => {
  const { t } = useTranslation()

  return (
    <footer className="footer">
      <div className="container">
        <small>{t('footer.copyright', { year: new Date().getFullYear() })}</small>
      </div>
    </footer>
  )
}

export default Footer
