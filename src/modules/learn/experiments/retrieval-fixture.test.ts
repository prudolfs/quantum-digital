import { describe, expect, it } from 'vitest'
import { evaluateRetrieval, retrievalCases } from './retrieval-fixture'

describe('retrieval evaluation lesson', () => {
  it('uses the candidate limit and computes recall against all expected items', () => {
    const example = retrievalCases[0]

    expect(evaluateRetrieval(example, 'lexical', 2)).toEqual({
      candidates: ['architecture', 'node'],
      matches: 1,
      recall: 0.5,
    })
    expect(evaluateRetrieval(example, 'expanded', 1).recall).toBe(0.5)
    expect(evaluateRetrieval(example, 'expanded', 2).recall).toBe(1)
  })

  it('leaves recall undefined as a score for a query with no relevant lessons', () => {
    const example = retrievalCases[3]
    expect(evaluateRetrieval(example, 'lexical', 3)).toEqual({
      candidates: [],
      matches: 0,
      recall: null,
    })
    expect(evaluateRetrieval(example, 'expanded', 3)).toEqual({
      candidates: ['architecture'],
      matches: 0,
      recall: null,
    })
  })
})
