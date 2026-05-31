export const programmerProfile = {
  name: 'Ronal',
  title: 'Software Developer',
  focus: 'Conscious interfaces & minimal architecture',
  location: 'Israel',
  stack: ['React', 'TypeScript', 'Node.js'] as const,
  contact: {
    email: 'hello@example.com',
    github: 'github.com/example',
  },
} as const

/** Lines the presence "types" on entry — inferred traits, not a résumé dump. */
export const aiProgrammerObservations: readonly string[] = [
  'Subject identified. Beginning inference…',
  'Pattern: builds systems that feel alive, not decorative.',
  'Pattern: strips complexity until only intent remains.',
  'Pattern: treats every interaction as a conversation.',
  'Pattern: patient with craft, restless with noise.',
  'Pattern: light surfaces, deep structure underneath.',
  'Inference complete. Profile assembled.',
]
