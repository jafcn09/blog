import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import ThemeLangControls from '../common/ThemeLangControls'
import './topbar.css'

export const SECTIONS = ['work', 'stack', 'credentials', 'archive', 'contact']

const TopBar = () => {
  const { t } = useTranslation()
  const [activa, setActiva] = useState('')

  // La seccion activa sigue al scroll, no solo al clic: el nav anterior se
  // quedaba marcando la ultima pulsada aunque el visitante ya estuviera lejos.
  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length) setActiva(visible[0].target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' }
    )

    for (const id of SECTIONS) {
      const node = document.getElementById(id)
      if (node) observer.observe(node)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <div className="topbar">
      <div className="container topbar__inner">
        <a className="topbar__name" href="#hero">Jhafet Cánepa</a>

        <nav className="topbar__nav" aria-label={t('nav.label')}>
          {SECTIONS.map((id) => (
            <a
              key={id}
              className={`topbar__link ${activa === id ? 'is-active' : ''}`}
              href={`#${id}`}
              aria-current={activa === id ? 'true' : undefined}
            >
              {t(`nav.${id}`)}
            </a>
          ))}
        </nav>

        <div className="topbar__controls">
          <ThemeLangControls prefix="topbar" />
        </div>
      </div>
    </div>
  )
}

export default TopBar
