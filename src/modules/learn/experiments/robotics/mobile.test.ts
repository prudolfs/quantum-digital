import { expect, test } from 'vitest'
import { advance, origin, toWorld, square, staleHit, headings } from './mobile'

test('straight travel and a spin have the correct limiting poses', () => {
  expect(advance(origin, 1, 1, 0.4)).toEqual({ x: 1, y: 0, heading: 0 })
  const spin = advance(origin, -0.3, 0.3, 0.4)
  expect(Math.hypot(spin.x, spin.y)).toBe(0)
  expect(spin.heading).toBeCloseTo(1.5)
})
test('constant wheel velocities give the same arc at different step sizes', () => {
  const end = advance(origin, 0.8, 1.6, 0.4)
  const half = advance(origin, 0.4, 0.8, 0.4)
  const split = advance(half, 0.4, 0.8, 0.4)
  expect(end.x).toBeCloseTo(0.6 * Math.sin(2))
  expect(end.y).toBeCloseTo(0.6 * (1 - Math.cos(2)))
  expect(split.x).toBeCloseTo(end.x)
  expect(split.y).toBeCloseTo(end.y)
})
test('a forward sensor offset rotates with the chassis', () => {
  const point = toWorld({ x: 2, y: 1, heading: Math.PI / 2 }, 1.2, 0)
  expect(point.x).toBeCloseTo(2)
  expect(point.y).toBeCloseTo(2.2)
})
test('calibration error accumulates while slip changes heading only on the patch', () => {
  const perfect = square(0, 0)[400]
  expect(Math.hypot(perfect.truth.x, perfect.truth.y)).toBeCloseTo(0)
  expect(perfect.truth.heading).toBeCloseTo(2 * Math.PI)
  const biased = square(0.03, 0)[400]
  expect(biased.estimate).toEqual(perfect.estimate)
  expect(Math.hypot(biased.truth.x, biased.truth.y)).toBeCloseTo(0.90224)
  const slip = square(0, 0.25)
  for (const i of [132, 148, 400]) {
    const { truth, estimate } = slip[i]
    expect(truth.heading - estimate.heading).toBeCloseTo(
      i === 132 ? 0 : -0.25,
      8,
    )
  }
})
test('delay affects the mapped coordinate, never the recorded range', () => {
  expect(staleHit(1, 500)).toMatchObject({ range: 3, wall: 4, late: 4.5 })
  expect(staleHit(0, 1000).late).toBe(4)
  expect(staleHit(2, 0).late).toBe(4)
})
test('heading gain weights the same fixes by uncertainty', () => {
  const frames = headings(1, 4)
  expect(frames[0]).toMatchObject({
    predicted: 5,
    fix: 1,
    prior: 4,
    gain: 0.5,
    estimate: 3,
    variance: 2,
  })
  expect(frames[9].estimate).toBeCloseTo(40.84)
  expect(headings(1, 25)[0].gain).toBeLessThan(0.5)
  expect(headings(9, 4)[0].gain).toBeGreaterThan(0.5)
})
