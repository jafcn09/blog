import { useState, useEffect, useRef, useCallback } from 'react'

export const DURACION = 5000

export const useSkeleton = (duracion = DURACION) => {
  const soportado = typeof IntersectionObserver !== 'undefined'
  const [cargando, setCargando] = useState(soportado)
  const nodo = useRef(null)
  const ref = useCallback((elemento) => {
    nodo.current = elemento
  }, [])

  useEffect(() => {
    if (!soportado) return

    let temporizador
    const observador = new IntersectionObserver((entradas) => {
      if (!entradas.some((entrada) => entrada.isIntersecting)) return

      observador.disconnect()
      temporizador = setTimeout(() => setCargando(false), duracion)
    })

    if (nodo.current) observador.observe(nodo.current)

    return () => {
      observador.disconnect()
      clearTimeout(temporizador)
    }
  }, [soportado, duracion])

  return { ref, cargando }
}
