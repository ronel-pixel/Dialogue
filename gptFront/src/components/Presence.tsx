import type { CSSProperties } from 'react'
import './Presence.css'
import type { PresenceMode } from '../services/presenceLanguage'

interface PresenceProps {
  mode: PresenceMode
  intensity?: number
}

export function Presence({ mode, intensity = 0 }: PresenceProps) {
  const intensityLevel = Math.max(0, Math.min(1, intensity))
  const intensityClass =
    intensityLevel >= 0.66 ? 'high' : intensityLevel >= 0.33 ? 'mid' : intensityLevel > 0 ? 'low' : ''

  return (
    <div
      className={[
        'presence',
        `presence--${mode}`,
        intensityClass ? `presence--intensity-${intensityClass}` : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ '--presence-intensity': intensityLevel } as CSSProperties}
      aria-hidden="true"
    >
      <div className="presence__halo" />
      <div className="presence__body">
        <div className="presence__inner" />
        <div className="presence__core" />
        <div className="presence__specular" />
      </div>
      <div className="presence__orbit presence__orbit--outer" />
      <div className="presence__orbit presence__orbit--inner" />
      <div className="presence__ripple" />
      <div className="presence__arc" />
    </div>
  )
}
