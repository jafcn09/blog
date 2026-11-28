import React from 'react'
import { useTranslation, Trans } from 'react-i18next'
import { HERO } from '../../content/hero'
import { display } from '../../content/placeholder'
import AvailabilityBadge from './AvailabilityBadge'
import ThemeLangControls from '../common/ThemeLangControls'
import LazyImage from '../common/LazyImage'
import CV from '../../assets/CURRICULUMVITAE-JHAFETCANEPAMACEDA.pdf'
import RETRATO from '../../assets/retrato.jpeg'
import './hero.css'

const Rule = () => <hr className="hero__rule" />

const Hero = () => {
  const { t } = useTranslation()

  return (
    <header id="hero" className="hero">
      <div className="hero__controls">
        <ThemeLangControls prefix="hero" />
      </div>

      <div className="container hero__container">
        <div className="hero__meta">
          <AvailabilityBadge available={HERO.available} />
          <span className="hero__place">{t('hero.portrait.place')}</span>
        </div>

        <Rule />

        <div className="hero__main">
          <div className="hero__content">
            <h1 className="hero__claim">
              <Trans defaults={display(t(HERO.claimKey))} components={{ em: <em /> }} />
            </h1>
            <p className="hero__context">{display(t(HERO.contextKey))}</p>
          </div>

          <figure className="hero__portrait">
            <LazyImage src={RETRATO} alt={t('hero.portrait.alt')} />
            <figcaption>
              <span className="hero__portrait-name">Jhafet Cánepa</span>
              <span className="hero__portrait-place">{t('hero.portrait.place')}</span>
            </figcaption>
          </figure>
        </div>

        <Rule />

        <dl className="hero__stats">
          {HERO.stats.map((stat) => (
            <div key={stat.labelKey} className="hero__stat">
              <dt className="hero__stat-label">{t(stat.labelKey)}</dt>
              <dd className="hero__stat-value">{display(t(stat.valueKey), '—')}</dd>
            </div>
          ))}
        </dl>

        <Rule />

        <div className="hero__actions">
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
      </div>
    </header>
  )
}

export default Hero
