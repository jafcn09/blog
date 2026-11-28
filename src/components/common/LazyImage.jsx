import { useState } from 'react'
import { useSkeleton } from './useSkeleton'
import './lazyImage.css'

const LazyImage = ({
  src,
  alt,
  className = '',
  wrapperClassName = '',
  onLoad = () => {},
  onError = () => {},
}) => {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const showSkeleton = useSkeleton(!loaded && !failed)

  return (
    <div className={`lazy-image-wrapper ${wrapperClassName}`}>
      {showSkeleton && <div className="lazy-image-skeleton" aria-hidden="true" />}

      {failed && (
        <div className="lazy-image-error">
          <span>{alt}</span>
        </div>
      )}

      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`lazy-image ${className} ${loaded ? 'loaded' : ''}`}
        onLoad={() => { setLoaded(true); onLoad() }}
        onError={() => { setFailed(true); onError() }}
      />
    </div>
  )
}

export default LazyImage
