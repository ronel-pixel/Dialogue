import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { aboutTypewriterLines } from '../config/about.config'
import { useLineTypewriter } from '../hooks/useLineTypewriter'
import { resolveComposingIntensity, type PresenceMode } from '../services/presenceLanguage'
import { Presence } from './Presence'
import './AboutPage.css'

const EXPRESSION_HOLD_MS = 1100

const TYPEWRITER_OPTIONS = {
  charDelayMs: 18,
  linePauseMs: 260,
  startDelayMs: 450,
} as const

export function AboutPage() {
  const {
    completedLines,
    currentPartial,
    isWaiting,
    isTyping,
    isPausing,
    isComplete,
  } = useLineTypewriter(aboutTypewriterLines, TYPEWRITER_OPTIONS)

  const [presenceMode, setPresenceMode] = useState<PresenceMode>('processing')

  const composingIntensity = useMemo(() => {
    if (!isTyping) return 0
    return resolveComposingIntensity(currentPartial.length)
  }, [isTyping, currentPartial.length])

  useEffect(() => {
    if (isWaiting) {
      setPresenceMode('processing')
      return
    }

    if (isComplete) {
      setPresenceMode('express-thoughtful')
      const timer = window.setTimeout(() => setPresenceMode('idle'), EXPRESSION_HOLD_MS)
      return () => window.clearTimeout(timer)
    }

    if (isTyping) {
      setPresenceMode('composing')
      return
    }

    if (isPausing) {
      setPresenceMode('attentive')
    }
  }, [isWaiting, isTyping, isPausing, isComplete])

  return (
    <section className="about dialogue" aria-labelledby="about-title">
      <header className="about__head dialogue__head">
        <Presence mode={presenceMode} intensity={composingIntensity} />
      </header>

      <div className="about__body flow">
        <p id="about-title" className="about__label">
          About Dialogue
        </p>

        <div className="about__stream" aria-live="polite">
          {completedLines.map((line, index) => (
            <p key={`${index}-${line}`} className="about__line about__line--settled">
              {line}
            </p>
          ))}

          {(isTyping || isPausing) && (
            <p
              className={[
                'about__line',
                'about__line--active',
                isTyping ? 'about__line--typing' : 'about__line--pause',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {currentPartial}
              {isTyping && <span className="about__cursor" aria-hidden="true" />}
            </p>
          )}
        </div>
      </div>

      <nav className="dialogue__nav" aria-label="About navigation">
        <div className="dialogue__nav-left" aria-hidden="true" />
        <Link className="dialogue__about" to="/">
          ← Back to dialogue
        </Link>
      </nav>

      <footer className="dialogue__foot about__foot-spacer" aria-hidden="true">
        <div className="dialogue__input-wrap about__foot-spacer-inner" />
      </footer>
    </section>
  )
}
