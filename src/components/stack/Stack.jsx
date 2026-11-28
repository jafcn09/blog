import React from 'react'
import { useTranslation } from 'react-i18next'
import { STACK } from '../../content/stack'
import './stack.css'

const Stack = () => {
  const { t } = useTranslation()

  return (
    <section id="stack" className="stack">
      <div className="container">
        <div className="stack__head">
          <span className="stack__label">{t('stack.label')}</span>
          <h2 className="stack__title">{t('stack.title')}</h2>
        </div>

        <dl className="stack__list">
          {STACK.map((group) => (
            <div key={group.key} className="stack__row">
              <dt className="stack__category">{t(`experience.${group.key}`)}</dt>
              <dd className="stack__items">
                {group.items.map((item) => (
                  <span key={item} className="stack__item">{item}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export default Stack
