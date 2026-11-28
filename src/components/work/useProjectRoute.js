import { useState, useEffect, useCallback } from 'react'
import { getProject } from '../../content/projects'

const PREFIX = '#/proyecto/'

// Un slug que no corresponde a ningun proyecto devuelve null: un enlace viejo
// compartido deja la pagina normal, no un panel vacio.
const readSlug = () => {
  const hash = window.location.hash
  if (!hash.startsWith(PREFIX)) return null
  const slug = hash.slice(PREFIX.length)
  return getProject(slug) ? slug : null
}

export const useProjectRoute = () => {
  const [slug, setSlug] = useState(readSlug)

  useEffect(() => {
    const sync = () => setSlug(readSlug())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const open = useCallback((next) => {
    window.location.hash = PREFIX + next
    setSlug(readSlug())
  }, [])

  const close = useCallback(() => {
    window.location.hash = ''
    setSlug(null)
  }, [])

  return { slug, open, close }
}
