import { useEffect, useState } from 'react'

type TypewriterPhase = 'waiting' | 'typing' | 'pausing' | 'complete'

interface UseLineTypewriterOptions {
  charDelayMs?: number
  linePauseMs?: number
  startDelayMs?: number
}

export function useLineTypewriter(
  lines: readonly string[],
  options: UseLineTypewriterOptions = {}
) {
  const {
    charDelayMs = 28,
    linePauseMs = 480,
    startDelayMs = 850,
  } = options

  const [phase, setPhase] = useState<TypewriterPhase>('waiting')
  const [lineIndex, setLineIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)

  useEffect(() => {
    if (lines.length === 0) {
      setPhase('complete')
      return
    }

    if (phase !== 'waiting') return

    const startTimer = window.setTimeout(() => {
      setPhase('typing')
    }, startDelayMs)

    return () => window.clearTimeout(startTimer)
  }, [lines.length, phase, startDelayMs])

  useEffect(() => {
    if (phase !== 'typing' && phase !== 'pausing') return

    const currentLine = lines[lineIndex] ?? ''

    if (phase === 'typing') {
      if (charIndex < currentLine.length) {
        const timer = window.setTimeout(() => {
          setCharIndex((count) => count + 1)
        }, charDelayMs)
        return () => window.clearTimeout(timer)
      }

      setPhase('pausing')
      return
    }

    const pauseTimer = window.setTimeout(() => {
      if (lineIndex >= lines.length - 1) {
        setPhase('complete')
        return
      }

      setLineIndex((index) => index + 1)
      setCharIndex(0)
      setPhase('typing')
    }, linePauseMs)

    return () => window.clearTimeout(pauseTimer)
  }, [phase, lineIndex, charIndex, lines, charDelayMs, linePauseMs])

  const completedLines = lines.slice(0, lineIndex)
  const currentPartial = (lines[lineIndex] ?? '').slice(0, charIndex)

  return {
    completedLines,
    currentPartial,
    lineIndex,
    isWaiting: phase === 'waiting',
    isTyping: phase === 'typing',
    isPausing: phase === 'pausing',
    isComplete: phase === 'complete',
  }
}
