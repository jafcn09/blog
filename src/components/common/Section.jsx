import { useEffect, useRef } from 'react'
import Skeleton from './Skeleton'
import { useSkeleton } from './useSkeleton'
import './reveal.css'

const Section = ({
  etiqueta: Etiqueta = 'section',
  id,
  className,
  forma,
  bloques,
  titulares,
  children,
}) => {
  const cargando = useSkeleton(typeof IntersectionObserver === 'function')
  const section = useRef(null)

  useEffect(() => {
    if (cargando || typeof IntersectionObserver !== 'function') return

    const targets = section.current.querySelectorAll('[data-reveal]')
    if (!targets.length) return

    const observer = new IntersectionObserver((entries) => {
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        if (!reducedMotion && !target.matches(':focus-within')) target.setAttribute('data-revealed', '')
        observer.unobserve(target)
      }
    }, { rootMargin: '0px 0px -24px' })

    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [cargando])

  return (
    <Etiqueta ref={section} id={id} className={className} aria-busy={cargando}>
      {cargando ? (
        <div className="container">
          <Skeleton forma={forma} bloques={bloques} titulares={titulares} />
        </div>
      ) : (
        children
      )}
    </Etiqueta>
  )
}

export default Section
