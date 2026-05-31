/** About page copy — each line is "Title: description" for the typewriter stream */

export interface AboutSection {
  readonly title: string
  readonly body: string
}

export const aboutSections: readonly AboutSection[] = [
  {
    title: 'Creator',
    body: 'Built by Ronel, a junior full-stack developer (John Bryce), as a project pairing modern web tooling with AI chat.',
  },
  {
    title: 'Technology Stack',
    body: 'React on the frontend; Python and FastAPI on the backend, organized for clarity and room to grow.',
  },
  {
    title: 'Design Origin',
    body: 'Shaped by one question: how might an autonomous AI choose to appear in 2050?',
  },
  {
    title: 'Digital Identity',
    body: 'A reactive eye-like presence whose expressions shift while it thinks and replies.',
  },
  {
    title: 'User Experience',
    body: 'Meant to feel like talking to an active mind—not a generic chat box.',
  },
  {
    title: 'Architecture',
    body: 'A modular backend so new features can land without muddying the core.',
  },
  {
    title: 'Mission',
    body: 'To weave engineering, AI, and personality into richer dialogue.',
  },
  {
    title: 'Vision',
    body: 'If AI could design itself, Dialogue is one answer—identity you can actually meet.',
  },
] as const

function sectionToLine(section: AboutSection): string {
  return `${section.title}: ${section.body}`
}

/** Typewriter lines — title and body on the same line, separated by a colon */
export const aboutTypewriterLines: readonly string[] = [
  'About Dialogue',
  ...aboutSections.map(sectionToLine),
] as const
