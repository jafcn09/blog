import React, { useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { FEATURED, getProject } from '../../content/projects'
import { display, isPlaceholder } from '../../content/placeholder'
import { useProjectRoute } from './useProjectRoute'
import ProjectPanel from './ProjectPanel'
import './work.css'

const FeaturedWork = () => {
  const { t } = useTranslation()
  const { slug, open, close } = useProjectRoute()
  const cards = useRef({})

  // Al cerrar, el foco vuelve a la tarjeta de origen: sin esto el panel es una
  // trampa para quien navega con teclado.
  const handleClose = useCallback(() => {
    const origin = cards.current[slug]
    close()
    origin?.focus()
  }, [slug, close])

  return (
    <section id="work" className="work">
      <div className="container">
        <div className="work__head">
          <span className="work__label">{t('work.label')}</span>
          <h2 className="work__title">{t('work.title')}</h2>
        </div>

        <div className="work__grid">
          {FEATURED.map((project) => {
            const problem = t(project.problemKey)
            const solution = t(project.solutionKey)
            const summary = isPlaceholder(problem) ? solution : problem
            const result = t(project.resultKey)

            return (
              <button
                key={project.slug}
                type="button"
                className="work__card"
                ref={(node) => { cards.current[project.slug] = node }}
                onClick={() => open(project.slug)}
                aria-haspopup="dialog"
              >
                <p className="work__meta">
                  <span>{project.year}</span>
                  <span>{project.client}</span>
                </p>

                <h3 className="work__name">{t(project.titleKey)}</h3>

                <p className={`work__summary ${isPlaceholder(summary) ? 'is-pending' : ''}`}>
                  {display(summary, t('work.pending'))}
                </p>

                {!isPlaceholder(result) && (
                  <p className="work__result">{result}</p>
                )}

                <ul className="work__stack">
                  {project.stack.slice(0, 4).map((tech) => <li key={tech}>{tech}</li>)}
                </ul>

                <span className="work__open">{t('work.view')} &rarr;</span>
              </button>
            )
          })}
        </div>
      </div>

      <ProjectPanel project={slug ? getProject(slug) : null} onClose={handleClose} />
    </section>
  )
}

export default FeaturedWork
