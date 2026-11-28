import React from 'react'
import { useTranslation, Trans } from 'react-i18next'
import { HERO } from '../../content/hero'
import { display } from '../../content/placeholder'
import AvailabilityBadge from './AvailabilityBadge'
import ThemeLangControls from '../common/ThemeLangControls'
import LazyImage from '../common/LazyImage'
import { FaWhatsapp, FaLinkedinIn, FaGithub } from 'react-icons/fa'
import RETRATO from '../../assets/retrato.jpeg'

const WHATSAPP = 'https://wa.me/51967342317'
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
            <figcaption className="hero__portrait-name">Jhafet Cánepa</figcaption>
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
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noreferrer"
              aria-label={t('hero.links.cv')}
              title={t('hero.links.cv')}
            >
              <FaWhatsapp />
            </a>
            <a
              href="https://www.linkedin.com/in/jafetcanepa/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
            >
              <FaLinkedinIn />
            </a>
            <a
              href="https://github.com/jafcn09"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              title="GitHub"
            >
              <FaGithub />
            </a>
          </nav>
        </div>
      </div>
    </header>
  )
}

export default Hero
