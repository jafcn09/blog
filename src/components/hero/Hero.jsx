import React from 'react'
import { useTranslation, Trans } from 'react-i18next'
import { HERO } from '../../content/hero'
import { display } from '../../content/placeholder'
import AvailabilityBadge from './AvailabilityBadge'
import ThemeLangControls from '../common/ThemeLangControls'
import CV from '../../assets/CURRICULUMVITAE-JHAFETCANEPAMACEDA.pdf'
import RETRATO from '../../assets/retrato.jpeg'
import './hero.css'

const Hero = () => {
  const { t } = useTranslation()

  return (
    <header id="hero" className="hero">
      <div className="hero__controls">
        <ThemeLangControls prefix="hero" />
      </div>

      <div className="container hero__container">
        <div className="hero__content">
        <AvailabilityBadge available={HERO.available} />

        <h1 className="hero__claim">
          <Trans defaults={display(t(HERO.claimKey))} components={{ em: <em /> }} />
        </h1>

        <p className="hero__context">{display(t(HERO.contextKey))}</p>

        <ul className="hero__stats">
          {HERO.stats.map((stat) => (
            <li key={stat.labelKey} className="hero__stat">
              <span className="hero__stat-value">{display(t(stat.valueKey), '—')}</span>
              <span className="hero__stat-label">{t(stat.labelKey)}</span>
            </li>
          ))}
        </ul>

        <div className="hero__cta">
          <a className="btn btn--primary" href="#work">{t('hero.cta.work')}</a>
          <a className="btn btn--ghost" href="#contact">{t('hero.cta.talk')}</a>
        </div>

        <nav className="hero__links" aria-label={t('hero.links.label')}>
          <a href={CV} download>{t('hero.links.cv')}</a>
          <a href="https://www.linkedin.com/in/jafetcanepa/" target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://github.com/jafcn09" target="_blank" rel="noreferrer">GitHub</a>
        </nav>
        </div>

        <figure className="hero__portrait">
          <img src={RETRATO} alt={t('hero.portrait.alt')} loading="lazy" decoding="async" />
          <figcaption>
            <span className="hero__portrait-name">Jhafet Cánepa</span>
            <span className="hero__portrait-place">{t('hero.portrait.place')}</span>
          </figcaption>
        </figure>
      </div>
    </header>
  )
}

export default Hero
