import Section from '../common/Section'
import { useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { FEATURED, getProject } from '../../content/projects'
import { display, isPlaceholder } from '../../content/placeholder'
import { useProjectRoute } from './useProjectRoute'
import ProjectPanel from './ProjectPanel'
import './work.css'

const FeaturedWork = () => {
  const { t } = useTranslation()
  const { slug, open, close } = useProjectRoute()
  const project = slug ? getProject(slug) : null
  const cards = useRef({})

  const handleClose = useCallback(() => {
    const origin = cards.current[slug]
    close()
    origin?.focus()
  }, [slug, close])

  return (
    <Section id="work" className="work" forma="tarjetas" bloques={2}>
      <div className="container">
        <div className="work__head">
          <span className="work__label">{t('work.label')}</span>
          <h2 className="work__title" data-reveal="text">{t('work.title')}</h2>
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
                data-reveal="card"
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

                <span className="work__open">{t('work.view')} &rarr;</span>
              </button>
            )
          })}
        </div>
      </div>

      <ProjectPanel project={project?.featured ? project : null} onClose={handleClose} />
    </Section>
  )
}

export default FeaturedWork
