import { useState, useEffect } from 'react'

export const DURACION = 4500

export const useSkeleton = (activo = true) => {
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    if (!activo) return

    const temporizador = setTimeout(() => setCargando(false), DURACION)
    return () => clearTimeout(temporizador)
  }, [activo])

  return activo && cargando
}
