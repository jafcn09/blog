import React, { useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { FiArrowUpRight } from 'react-icons/fi'
import { ARCHIVE, getProject } from '../../content/projects'
import { useProjectRoute } from './useProjectRoute'
import ProjectPanel from './ProjectPanel'
import './work.css'

// Del mas reciente al mas antiguo. El sort de JavaScript es estable desde
// ES2019, asi que dentro de un mismo ano se respeta el orden del catalogo.
const porAno = (a, b) => parseInt(b.year, 10) - parseInt(a.year, 10)

// Una fila con caso escrito abre el panel; una sin el enlaza al sitio. Obligar a
// abrir un panel vacio seria peor que mandar al proyecto directamente.
const ProjectArchive = () => {
  const { t } = useTranslation()
  const { slug, open, close } = useProjectRoute()
  const rows = useRef({})

  const handleClose = useCallback(() => {
    const origin = rows.current[slug]
    close()
    origin?.focus()
  }, [slug, close])

  return (
    <section id="archive" className="archive">
      <div className="container">
        <div className="archive__head">
          <span className="archive__label">{t('work.archiveLabel')}</span>
          <h2 className="archive__title">{t('work.archive')}</h2>
        </div>

        <ul className="archive__list">
          {[...ARCHIVE].sort(porAno).map((project) => {
            const meta = (
              <>
                <span className="archive__year">{project.year}</span>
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

      <ProjectPanel project={slug ? getProject(slug) : null} onClose={handleClose} />
    </section>
  )
}

export default ProjectArchive
