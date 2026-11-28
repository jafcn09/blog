import { useTranslation } from 'react-i18next'
import { FiChevronUp } from 'react-icons/fi'
import './backToTop.css'

const BackToTop = () => {
  const { t } = useTranslation()

  const scrollToTop = () => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' })
  }

  return (
    <button
      type="button"
      className="back-to-top"
      aria-label={t('nav.backToTop')}
      onClick={scrollToTop}
    >
      <FiChevronUp aria-hidden="true" />
    </button>
  )
}

export default BackToTop
