import { describe, expect, it } from 'vitest'
import {
  classify,
  digits,
  fit,
  gradientCheck,
  gradients,
  approximate,
  target,
} from './ml-models'
import { history } from './software/react'
import { schedule } from './software/backend'
import { attempts, route, ticket } from './software/ai'

const sampleError = (n: number) =>
  Array.from(
    { length: 101 },
    (_, i) => (target(i / 100) - approximate(i / 100, n, 0)) ** 2,
  ).reduce((a, b) => a + b)

describe('machine learning samples', () => {
  it('ranks each unmasked template first and normalizes its scores', () => {
    digits.forEach((digit, i) => {
      const scores = classify(digit)
      expect(scores.indexOf(Math.max(...scores))).toBe(i)
      expect(scores.reduce((a, b) => a + b)).toBeCloseTo(1)
    })
  })
  it('recovers both weight derivatives and the bias derivative', () => {
    for (const index of [0, 1, 2]) {
      const { analytic, numeric } = gradientCheck(index, 1e-4)
      expect(numeric).toBeCloseTo(analytic, 8)
    }
  })
  it('starts both regularization runs from the same model', () => {
    const base = fit(0),
      regularized = fit(0.1)
    expect(base[0]).toEqual(regularized[0])
    expect(base[100].train).toBeLessThan(regularized[100].train)
    expect(base[100].validation).not.toEqual(regularized[100].validation)
  })
  it('reduces sample error with more sigmoid pairs', () => {
    expect(sampleError(12)).toBeLessThan(sampleError(2))
  })
  it('propagates a unit gradient through reproducible layers', () => {
    const trace = gradients(12, 1, false)
    expect(trace).toEqual(gradients(12, 1, false))
    expect(trace.at(-1)).toBe(1)
    expect(trace[0]).toBeLessThan(0.001)
  })
})
describe('software experiments', () => {
  it('discards the redo branch on a new edit', () => {
    expect(history([0, 0, 1, 0, 2])).toEqual({
      past: [0, 1],
      value: 2,
      future: [],
    })
  })
  it('waits for a free worker before scheduling a queued job', () => {
    expect(schedule(2, 60)[2]).toEqual({ worker: 1, start: 60, end: 120 })
  })
  it('includes backoff within the deadline and stops on success', () => {
    expect(attempts(2400, 4500).rows.map((r) => r.slice(1, 3))).toEqual([
      [0, 2000],
      [2050, 4050],
      [4150, 4500],
    ])
    expect(attempts(100, 4500).rows).toHaveLength(1)
  })
  it('rejects unknown destinations and nonnumeric priorities', () => {
    expect(
      route.safeParse({ destination: 'support', topic: 'cursor' }).success,
    ).toBe(false)
    const task = { category: 'other', summary: 'Review', priority: 3 }
    expect(ticket.safeParse(task).success).toBe(true)
    expect(ticket.safeParse({ ...task, priority: '3' }).success).toBe(false)
  })
})
