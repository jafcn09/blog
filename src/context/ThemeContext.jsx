import { createContext, useContext, useState, useEffect } from 'react'

export const ThemeContext = createContext()

const ELECCION = 'theme'

const leerEleccion = () => {
  try {
    return sessionStorage.getItem(ELECCION)
  } catch {
    return null
  }
}

const guardarEleccion = (tema) => {
  try {
    sessionStorage.setItem(ELECCION, tema)
  } catch {
    return
  }
}

const temaPuesto = () => document.documentElement.getAttribute('data-theme')

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(
    () => (leerEleccion() || temaPuesto() || 'dark') === 'dark'
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const toggleTheme = () => {
    const siguiente = isDark ? 'light' : 'dark'
    setIsDark(siguiente === 'dark')
    guardarEleccion(siguiente)
  }

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme debe usarse dentro de ThemeProvider')
  }
  return context
}
