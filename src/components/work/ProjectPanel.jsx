import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MdClose } from 'react-icons/md'
import { FiExternalLink } from 'react-icons/fi'
import { display, isPlaceholder } from '../../content/placeholder'
import LazyImage from '../common/LazyImage'
import Lightbox from './Lightbox'
import './work.css'

const FIELDS = ['problem', 'solution', 'result']
const VISIBLES = 3

const ProjectPanel = ({ project, onClose }) => {
  const { t } = useTranslation()
  const panel = useRef(null)
  const [foto, setFoto] = useState(null)

  useEffect(() => {
    if (!project) return

    panel.current?.focus()

    const onKey = (event) => {
      if (event.key === 'Escape' && foto === null) onClose()
    }
    document.addEventListener('keydown', onKey)

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [project, onClose, foto])

  if (!project) return null

  const titleId = `project-${project.slug}-title`
  const shots = project.gallery ?? [project.image]
  const hasGallery = shots.length > 1

  return (
    <div className="project-panel__overlay" onClick={onClose}>
      <article
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={hasGallery ? 'project-panel project-panel--gallery' : 'project-panel'}
        hidden={foto !== null}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="project-panel__bar">
          <p className="project-panel__meta">
            <span>{project.year}</span>
            <span>{project.client}</span>
          </p>
          <button className="project-panel__close" onClick={onClose} aria-label={t('work.close')}>
            <MdClose />
          </button>
        </div>

        <div className="project-panel__content">
          <div className="project-panel__visuals">
            <div className={hasGallery ? 'project-panel__shots is-gallery' : 'project-panel__shots'}>
              {shots.slice(0, VISIBLES).map((shot, index) => (
                <button
                  key={shot}
                  type="button"
                  className="project-panel__shot"
                  onClick={() => setFoto(index)}
                  aria-label={`${t(project.titleKey)} ${index + 1}`}
                >
                  <LazyImage src={shot} alt={`${t(project.titleKey)} ${index + 1}`} />
                </button>
              ))}
            </div>

            {hasGallery && (
              <button
                type="button"
                className="project-panel__see-all"
                onClick={() => setFoto(0)}
              >
                {t('work.seeAll', { count: shots.length })}
              </button>
            )}
          </div>

          <div className="project-panel__body">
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

            {project.link ? (
              <a className="btn btn--primary" href={project.link} target="_blank" rel="noreferrer">
                <FiExternalLink /> {t('work.visit')}
              </a>
            ) : (
              <p className="project-panel__no-link">{t('work.internal')}</p>
            )}
          </div>
        </div>
      </article>

      {foto !== null && (
        <Lightbox
          shots={shots}
          index={foto}
          alt={t(project.titleKey)}
          onClose={() => setFoto(null)}
        />
      )}
    </div>
  )
}

export default ProjectPanel
