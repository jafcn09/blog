import React, { useState, useEffect, useContext } from 'react'
import { useTranslation } from 'react-i18next'
import { ThemeContext } from '../../context/ThemeContext'
import './preloader.css'

const MIN_DISPLAY = 400
const MAX_DISPLAY = 1500
const WELCOME_DURATION = 600
const FADE_OUT = 350

const BAR_DELAYS = [0, 50, 100, 150, 200]

const Preloader = ({ onLoadComplete }) => {
  const [isMounted, setIsMounted] = useState(true)
  const [isExiting, setIsExiting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [showWelcome, setShowWelcome] = useState(false)
  const [barValues, setBarValues] = useState(() => BAR_DELAYS.map(() => 0))

  const { t } = useTranslation()
  const { isDark } = useContext(ThemeContext)

  // Devolver null no desmonta: el cleanup tiene que colgar de isExiting/isMounted.
  useEffect(() => {
    if (isExiting || !isMounted) return

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [isExiting, isMounted])

  useEffect(() => {
    const barTimers = BAR_DELAYS.map((delay, index) =>
      setTimeout(() => {
        setBarValues(prev => {
          const next = [...prev]
          next[index] = 60 + Math.random() * 40
          return next
        })
      }, delay)
    )

    return () => barTimers.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    const start = performance.now()
    let frame
    let welcomeTimer
    let exitTimer
    let finished = false

    let isReady = document.readyState === 'complete'
    const handleLoad = () => { isReady = true }
    if (!isReady) window.addEventListener('load', handleLoad)

    const finish = () => {
      if (finished) return
      finished = true

      setProgress(100)
      setShowWelcome(true)

      welcomeTimer = setTimeout(() => {
        setIsExiting(true)
        if (onLoadComplete) onLoadComplete()
        exitTimer = setTimeout(() => setIsMounted(false), FADE_OUT)
      }, WELCOME_DURATION)
    }

    const tick = () => {
      const elapsed = performance.now() - start

      setProgress(isReady ? 100 : Math.min(95, (elapsed / MAX_DISPLAY) * 100))

      if ((isReady && elapsed >= MIN_DISPLAY) || elapsed >= MAX_DISPLAY) {
        finish()
        return
      }

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(welcomeTimer)
      clearTimeout(exitTimer)
      window.removeEventListener('load', handleLoad)
    }
  }, [onLoadComplete])

  if (!isMounted) return null

  return (
    <div className={`preloader ${isDark ? 'dark' : 'light'} ${isExiting ? 'exiting' : ''}`}>
      <div className='preloader__container'>
        {!showWelcome ? (
          <>
            <div className='preloader__chart'>
              <div className='preloader__bars'>
                {barValues.map((value, index) => (
                  <div
                    key={index}
                    className='preloader__bar'
                    style={{ height: `${value}%` }}
                  />
                ))}
              </div>
              <div className='preloader__chart-line'></div>
            </div>

            <div className='preloader__info'>
              <div className='preloader__percentage'>
                {Math.round(Math.min(progress, 100))}
                <span className='preloader__percent-symbol'>%</span>
              </div>
              <div className='preloader__loading-text'>
                {t('preloader.loading')}
                <span className='preloader__dots-animate'>
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className='preloader__welcome'>
            <h1 className='preloader__welcome-text'>{t('preloader.welcome')}</h1>
            <div className='preloader__welcome-subtitle'>{t('preloader.user')}</div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Preloader
