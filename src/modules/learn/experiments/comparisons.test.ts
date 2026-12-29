import { expect, it } from 'vitest'
import { probabilities, hingeApprox } from './learning-comparisons'
import { target } from './ml-models'
import { histogram } from './software/browser-examples'
import { pageAfter } from './software/service-examples'
import { fuse, traceMetrics } from './software/agent-examples'

it('normalizes logits even when the shared offset would overflow exp', () => {
  const scores = probabilities([1002, 1001, 1000])
  expect(scores).toEqual(probabilities([2, 1, 0]))
  expect(scores.reduce((a, b) => a + b)).toBeCloseTo(1)
})
it('passes exactly through every knot, including the last endpoint', () => {
  for (let i = 0; i <= 7; i++)
    expect(hingeApprox(i / 7, 7)).toBeCloseTo(target(i / 7))
})
it('accounts for every worker sample and the starting midpoint', () => {
  expect(histogram(1)[5]).toBe(1)
  expect(histogram(400).reduce((a, b) => a + b)).toBe(400)
})
it('returns the lookahead row on the next page even across a deletion', () => {
  const first = pageAfter(3, 4, 6)
  expect(first).toEqual({ page: [4, 5, 7, 8], extra: 9 })
  expect(pageAfter(8, 4, 6)).toEqual({
    page: [9, 10, 11, 12],
    extra: undefined,
  })
})
it('breaks fusion ties by ID and rewards agreement across both rankings', () => {
  expect(fuse(60, 1).map(([id]) => id)).toEqual(['errors', 'pagination'])
  expect(fuse(60, 3)[0]).toEqual(['pagination', 1 / 61 + 1 / 62])
})
it('retains the route and Unicode character count without logging the question', () => {
  expect(traceMetrics('STOCK 🟠')).toEqual({
    question_characters: 7,
    route: 'inventory',
  })
})
