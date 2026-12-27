import { expect, test } from 'vitest'
import { buildQueueTrace, highWaterMark, recordCount } from './backpressure'

test('the first false write is accepted and a paused producer resumes after drain', () => {
  const ticks = buildQueueTrace(1, true)
  expect(ticks[1]).toMatchObject({ sent: 4, completed: 0, paused: true })
  expect(ticks[2]).toMatchObject({ sent: 4, completed: 1, paused: true })
  expect(ticks[5]).toMatchObject({ sent: 8, completed: 4, resumed: true })
})

test.each([1, 2, 3] as const)(
  'both policies finish at rate %i without dropping records',
  (rate) => {
    const unchecked = buildQueueTrace(rate, false)
    const controlled = buildQueueTrace(rate, true)

    for (const trace of [unchecked, controlled]) {
      expect(trace.at(-1)).toMatchObject({
        completed: recordCount,
        sent: recordCount,
      })
      for (const [index, tick] of trace.entries()) {
        expect(tick.completed).toBeLessThanOrEqual(tick.sent)
        expect(tick.sent).toBeLessThanOrEqual(recordCount)
        if (index > 0) {
          expect(tick.completed).toBeGreaterThanOrEqual(
            trace[index - 1].completed,
          )
          expect(tick.sent).toBeGreaterThanOrEqual(trace[index - 1].sent)
        }
      }
    }

    expect(controlled.at(-1)?.peak).toBe(highWaterMark)
    expect(unchecked.at(-1)?.peak).toBeGreaterThan(highWaterMark)
  },
)
