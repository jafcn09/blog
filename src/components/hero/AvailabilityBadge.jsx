import React from 'react'
import { useTranslation } from 'react-i18next'

const AvailabilityBadge = ({ available }) => {
  const { t } = useTranslation()

  return (
    <p className={`hero__availability ${available ? 'is-available' : ''}`}>
      <span className="hero__availability-dot" aria-hidden="true" />
      {t(available ? 'hero.status.available' : 'hero.status.unavailable')}
    </p>
  )
}

export default AvailabilityBadge
