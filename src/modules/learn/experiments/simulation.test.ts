import { expect, it } from 'vitest'
import { position, streamTrace } from './simulation'
import { trainingRun } from './optimization'

it('stops issuing writes at 8 KiB until the buffer drains', () => {
  const bounded = streamTrace(8, 3, true)
  const free = streamTrace(8, 3, false)
  expect(Math.max(...bounded.map((f) => f.queued))).toBe(8)
  expect(free[60].written).toBe(48)
  expect(free[60].queued).toBeGreaterThan(8)
  expect(bounded[60].written).toBeLessThan(48)
  for (const [i, f] of bounded.entries()) {
    if (f.waiting && f.queued > 1)
      expect(bounded[i + 1].written).toEqual(f.written)
  }
  expect(bounded[80].queued).toBe(0)
})
it('keeps the worked velocity and reflects once at either wall', () => {
  const v = { x: 60, y: 80 }
  expect(position(v, 1)).toEqual({ x: 108, y: 240 })
  expect(position(v, 2)).toEqual({ x: 168, y: 264 })
  expect(position({ ...v, y: -80 }, 2).y).toBe(56)
  expect(position({ x: 120, y: 0 }, 4)).toEqual({ x: 528, y: 160 })
})
it('compares runs from the same weights on the same examples', () => {
  const baseline = trainingRun()
  expect(trainingRun(0.1)[0]).toEqual(baseline[0])
  expect(trainingRun(0.1)[1].validation).toBeGreaterThan(baseline[1].validation)
})
