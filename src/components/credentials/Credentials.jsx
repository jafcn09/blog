import Section from '../common/Section'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiMaximize2 } from 'react-icons/fi'
import { CREDENTIALS } from '../../content/credentials'
import Lightbox from '../work/Lightbox'
import LazyImage from '../common/LazyImage'
import './credentials.css'

const Credentials = () => {
  const { t } = useTranslation()
  const [foto, setFoto] = useState(null)
  const fotos = CREDENTIALS.map((e) => e.image)

  return (
    <Section id="credentials" className="credentials" forma="tarjetas" bloques={3}>
      <div className="container">
        <div className="credentials__head">
          <span className="credentials__label">{t('credentials.label')}</span>
          <h2 className="credentials__title" data-reveal="text">{t('credentials.title')}</h2>
        </div>

        <ul className="credentials__list">
          {CREDENTIALS.map((event, index) => (
            <li key={event.key} className="credentials__row">
              <button type="button" onClick={() => setFoto(index)} aria-haspopup="dialog">
                <span className="credentials__thumb">
                  <LazyImage src={event.image} alt={t(`credentials.items.${event.key}.title`)} />
                </span>
                <span className="credentials__year">{event.year}</span>
                <span className="credentials__name">{t(`credentials.items.${event.key}.title`)}</span>
                <span className="credentials__org">{event.organizer}</span>
                <span className="credentials__role">{t(`credentials.items.${event.key}.role`)}</span>
                <FiMaximize2 className="credentials__icon" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {foto !== null && (
        <Lightbox
          shots={fotos}
          index={foto}
          alt={t('credentials.title')}
          onClose={() => setFoto(null)}
        />
      )}
    </Section>
  )
}

export default Credentials
