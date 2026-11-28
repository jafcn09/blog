import { useEffect, useRef } from 'react'
import LazyImage from '../common/LazyImage'
import RETRATO from '../../assets/retrato.jpeg'

const HeroPortrait = ({ alt }) => {
  const portrait = useRef(null)

  useEffect(() => {
    const media = window.matchMedia?.('(min-width: 880px) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    if (!media) return

    const element = portrait.current
    let frame = null

    const update = () => {
      frame = null
      const offset = Math.min(26, Math.max(0, window.scrollY * 0.06))
      element.style.translate = `0 ${offset}px`
    }

    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(update)
    }

    const stop = () => {
      window.removeEventListener('scroll', onScroll)
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      element.style.removeProperty('translate')
    }

    const sync = () => {
      stop()
      if (!media.matches) return
      update()
      window.addEventListener('scroll', onScroll, { passive: true })
    }

    sync()
    media.addEventListener?.('change', sync)
    return () => {
      media.removeEventListener?.('change', sync)
      stop()
    }
  }, [])

  return (
    <div className="hero__portrait" ref={portrait}>
      <LazyImage src={RETRATO} alt={alt} />
    </div>
  )
}

export default HeroPortrait
