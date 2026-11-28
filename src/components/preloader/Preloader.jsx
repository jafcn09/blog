import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import './preloader.css'

const BARS = [0, 60, 120, 180, 240]

const MIN_DISPLAY = 400
const MAX_DISPLAY = 1500
const WELCOME_DURATION = 600
const FADE_OUT = 350

const Preloader = ({ onLoadComplete }) => {
  const [isMounted, setIsMounted] = useState(true)
  const [isExiting, setIsExiting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [showWelcome, setShowWelcome] = useState(false)
  const [bars, setBars] = useState(() => BARS.map(() => 0))

  const { t } = useTranslation()

  // Devolver null no desmonta: el cleanup tiene que colgar de isExiting/isMounted.
  useEffect(() => {
    if (isExiting || !isMounted) return

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [isExiting, isMounted])

  useEffect(() => {
    const timers = BARS.map((delay, index) =>
      setTimeout(() => {
        setBars((prev) => {
          const next = [...prev]
          next[index] = 34 + Math.random() * 66
          return next
        })
      }, delay)
    )
    return () => timers.forEach(clearTimeout)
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
    <div className={`preloader ${isExiting ? 'exiting' : ''}`}>
      <div className="preloader__inner">
        {!showWelcome ? (
          <>
            <div className="preloader__chart" aria-hidden="true">
              {bars.map((value, index) => (
                <span key={index} style={{ height: `${value}%` }} />
              ))}
            </div>

            <div
              className="preloader__rule"
              role="progressbar"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow={Math.round(Math.min(progress, 100))}
              aria-label={t('preloader.loading')}
            >
              <span style={{ transform: `scaleX(${Math.min(progress, 100) / 100})` }} />
            </div>

            <p className="preloader__status">
              <span>{t('preloader.loading')}</span>
              <span className="preloader__pct">
                {String(Math.round(Math.min(progress, 100))).padStart(3, '0')}
              </span>
            </p>
          </>
        ) : (
          <div className="preloader__welcome">
            <p className="preloader__welcome-word">{t('preloader.welcome')}</p>
            <p className="preloader__welcome-who">{t('preloader.user')}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Preloader
