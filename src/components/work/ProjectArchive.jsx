import Section from '../common/Section'
import { useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { FiArrowUpRight } from 'react-icons/fi'
import { ARCHIVE, getProject } from '../../content/projects'
import { useProjectRoute } from './useProjectRoute'
import ProjectPanel from './ProjectPanel'
import './work.css'

const ProjectArchive = () => {
  const { t } = useTranslation()
  const { slug, open, close } = useProjectRoute()
  const project = slug ? getProject(slug) : null
  const rows = useRef({})

  const handleClose = useCallback(() => {
    const origin = rows.current[slug]
    close()
    origin?.focus()
  }, [slug, close])

  return (
    <Section id="archive" className="archive" forma="lista" bloques={5}>
      <div className="container">
        <div className="archive__head">
          <span className="archive__label">{t('work.archiveLabel')}</span>
          <h2 className="archive__title" data-reveal="text">{t('work.archive')}</h2>
        </div>

        <ul className="archive__list">
          {ARCHIVE.map((project) => {
            const meta = (
              <>
                <span className="archive__name">{t(project.titleKey)}</span>
                <span className="archive__client">{project.client}</span>
              </>
            )

            return (
              <li key={project.slug} className="archive__row">
                {project.problemKey ? (
                  <button
                    type="button"
                    ref={(node) => { rows.current[project.slug] = node }}
                    onClick={() => open(project.slug)}
                    aria-haspopup="dialog"
                  >
                    {meta}
                    <FiArrowUpRight className="archive__icon" aria-hidden="true" />
                  </button>
                ) : (
                  <a href={project.link} target="_blank" rel="noreferrer">
                    {meta}
                    <FiArrowUpRight className="archive__icon" aria-hidden="true" />
                  </a>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      <ProjectPanel project={project && !project.featured ? project : null} onClose={handleClose} />
    </Section>
  )
}

export default ProjectArchive
