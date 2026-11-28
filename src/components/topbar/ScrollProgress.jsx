import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

const ScrollProgress = () => {
  const { t } = useTranslation()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const scroller = document.scrollingElement ?? document.documentElement
    let frame = null

    const update = () => {
      frame = null
      const range = scroller.scrollHeight - scroller.clientHeight
      setProgress(range > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / range)) : 0)
    }

    const scheduleUpdate = () => {
      if (frame === null) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)

    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(scheduleUpdate) : null
    observer?.observe(document.body)

    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      observer?.disconnect()
      if (frame !== null) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div
      className="scroll-progress"
      role="progressbar"
      aria-label={t('nav.scrollProgress')}
      aria-valuenow={Math.round(progress * 100)}
    >
      <span style={{ transform: `scaleX(${progress})` }} />
    </div>
  )
}

export default ScrollProgress
