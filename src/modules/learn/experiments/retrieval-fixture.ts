export const retrievalLessons = {
  architecture: 'Architecture and code structure',
  activation: 'What an activation changes',
  fastapi: 'Service boundaries in Python and FastAPI',
  forward: 'Follow a prediction through a network',
  native: 'React Native feature boundaries',
  node: 'Service boundaries in Node.js and Bun',
} as const

type Lesson = keyof typeof retrievalLessons
export type Retriever = 'lexical' | 'expanded'

type RetrievalCase = {
  question: string
  expected: Lesson[]
  rankings: Record<Retriever, Lesson[]>
}

export const retrievalCases: RetrievalCase[] = [
  {
    question: 'Where do I learn to handle a lost acknowledgement?',
    expected: ['node', 'native'],
    rankings: {
      lexical: ['architecture', 'node', 'fastapi'],
      expanded: ['node', 'native', 'fastapi'],
    },
  },
  {
    question: 'How does a prediction pass through a neural network?',
    expected: ['forward'],
    rankings: {
      lexical: ['forward', 'activation'],
      expanded: ['activation', 'forward'],
    },
  },
  {
    question: 'Which lesson introduces FastAPI?',
    expected: ['fastapi'],
    rankings: {
      lexical: ['fastapi', 'node'],
      expanded: ['fastapi', 'node', 'architecture'],
    },
  },
  {
    question: 'Where is the lesson on audio synthesis?',
    expected: [],
    rankings: { lexical: [], expanded: ['architecture'] },
  },
]

export function evaluateRetrieval(
  example: RetrievalCase,
  retriever: Retriever,
  limit: number,
) {
  const candidates = example.rankings[retriever].slice(0, limit)
  const matches = candidates.filter((id) =>
    example.expected.includes(id),
  ).length
  return {
    candidates,
    matches,
    recall: example.expected.length ? matches / example.expected.length : null,
  }
}
