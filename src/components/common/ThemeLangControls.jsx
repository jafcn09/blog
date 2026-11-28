import React from 'react'
import { BsSun, BsMoon } from 'react-icons/bs'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../../context/ThemeContext'

const ThemeLangControls = ({ prefix }) => {
  const { i18n } = useTranslation()
  const { isDark, toggleTheme } = useTheme()

  const language = i18n.resolvedLanguage || i18n.language
  const changeLanguage = () => i18n.changeLanguage(language === 'es' ? 'en' : 'es')

  return (
    <>
      <button
        className={`${prefix}__control-btn ${prefix}__theme-btn`}
        onClick={toggleTheme}
        title={isDark ? 'Light mode' : 'Dark mode'}
      >
        {isDark ? <BsSun /> : <BsMoon />}
      </button>

      <button
        className={`${prefix}__control-btn ${prefix}__lang-btn`}
        onClick={changeLanguage}
        title={language === 'es' ? 'English' : 'Español'}
      >
        {language.toUpperCase()}
      </button>
    </>
  )
}

export default ThemeLangControls
