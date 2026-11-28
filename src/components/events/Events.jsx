import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiMaximize2 } from 'react-icons/fi'
import { EVENTS } from '../../content/events'
import Lightbox from '../work/Lightbox'
import LazyImage from '../common/LazyImage'
import './events.css'

const Events = () => {
  const { t } = useTranslation()
  const [foto, setFoto] = useState(null)
  const fotos = EVENTS.map((e) => e.image)

  return (
    <section id="events" className="events">
      <div className="container">
        <div className="events__head">
          <span className="events__label">{t('events.label')}</span>
          <h2 className="events__title">{t('events.title')}</h2>
        </div>

        <ul className="events__list">
          {EVENTS.map((event, index) => (
            <li key={event.key} className="events__row">
              <button type="button" onClick={() => setFoto(index)} aria-haspopup="dialog">
                <span className="events__thumb">
                  <LazyImage src={event.image} alt={t(`events.items.${event.key}.title`)} />
                </span>
                <span className="events__year">{event.year}</span>
                <span className="events__name">{t(`events.items.${event.key}.title`)}</span>
                <span className="events__org">{event.organizer}</span>
                <span className="events__role">{t(`events.items.${event.key}.role`)}</span>
                <FiMaximize2 className="events__icon" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {foto !== null && (
        <Lightbox
          shots={fotos}
          index={foto}
          alt={t('events.title')}
          onClose={() => setFoto(null)}
        />
      )}
    </section>
  )
}

export default Events
