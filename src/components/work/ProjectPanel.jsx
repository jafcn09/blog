import React, { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { MdClose } from 'react-icons/md'
import { FiExternalLink } from 'react-icons/fi'
import { display, isPlaceholder } from '../../content/placeholder'
import LazyImage from '../common/LazyImage'
import './work.css'

const FIELDS = ['problem', 'solution', 'result']

const ProjectPanel = ({ project, onClose }) => {
  const { t } = useTranslation()
  const panel = useRef(null)

  useEffect(() => {
    if (!project) return

    panel.current?.focus()

    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [project, onClose])

  if (!project) return null

  const titleId = `project-${project.slug}-title`

  return (
    <div className="project-panel__overlay" onClick={onClose}>
      <article
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="project-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="project-panel__close" onClick={onClose} aria-label={t('work.close')}>
          <MdClose />
        </button>

        <div className={`project-panel__shots ${project.gallery ? 'is-gallery' : ''}`}>
          {(project.gallery ?? [project.image]).map((shot, index) => (
            <LazyImage
              key={shot}
              src={shot}
              alt={`${t(project.titleKey)} ${index + 1}`}
              wrapperClassName="project-panel__shot"
            />
          ))}
        </div>

        <div className="project-panel__body">
          <p className="project-panel__meta">
            <span>{project.year}</span>
            <span>{project.client}</span>
          </p>

          <h2 id={titleId} className="project-panel__title">{t(project.titleKey)}</h2>

          <p className="project-panel__role">{display(t(project.roleKey), t('work.pending'))}</p>

          {FIELDS.map((field) => {
            const value = t(project[`${field}Key`])
            return (
              <section key={field} className="project-panel__field">
                <h3>{t(`work.${field}`)}</h3>
                <p className={isPlaceholder(value) ? 'is-pending' : ''}>
                  {display(value, t('work.pending'))}
                </p>
              </section>
            )
          })}

          <ul className="project-panel__stack">
            {project.stack.map((tech) => <li key={tech}>{tech}</li>)}
          </ul>

          {project.link ? (
            <a className="btn btn--primary" href={project.link} target="_blank" rel="noreferrer">
              <FiExternalLink /> {t('work.visit')}
            </a>
          ) : (
            <p className="project-panel__no-link">{t('work.internal')}</p>
          )}
        </div>
      </article>
    </div>
  )
}

export default ProjectPanel
