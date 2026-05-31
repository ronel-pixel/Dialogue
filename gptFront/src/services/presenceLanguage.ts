export type PresenceMode =
  | 'dormant'
  | 'idle'
  | 'attentive'
  | 'composing'
  | 'absorbing'
  | 'processing'
  | 'express-brief'
  | 'express-thoughtful'
  | 'express-curious'
  | 'express-warm'

export function resolveResponseExpression(content: string): PresenceMode {
  const text = content.trim().toLowerCase()

  if (text.endsWith('?')) {
    return 'express-curious'
  }

  if (/^(yes|good|that|i understand|noted|go on)/.test(text)) {
    return 'express-warm'
  }

  if (text.length < 28) {
    return 'express-brief'
  }

  return 'express-thoughtful'
}

export function resolveComposingIntensity(length: number): number {
  if (length <= 0) return 0
  return Math.min(length / 80, 1)
}
