import { expect, test } from 'vitest'
import { cell, scan, stereo, loopPose, route, delivery } from './navigation'

test('a ray stops at the near wall and a second viewpoint reveals the shelf', () => {
  const first = scan(false, 70).cells,
    second = scan(true, 70).cells
  expect(first[cell(14, 3)]).toBe('hit')
  expect(first[cell(14, 7)]).toBe('free')
  expect(first[cell(21, 3)]).toBe('unknown')
  expect(second[cell(21, 3)]).toBe('hit')
  expect(first.filter((s) => s === 'hit')).toHaveLength(19)
  expect(second.filter((s) => s === 'hit')).toHaveLength(28)
  first.forEach((s, i) => {
    if (s !== 'unknown') expect(second[i]).toBe(s)
  })
})
test('one pixel costs more depth at a distance and less with a wider baseline', () => {
  expect(stereo(4, 12, 0)).toEqual({ disparity: 12, estimate: 4 })
  expect(stereo(4, 12, 1).estimate).toBeCloseTo(3.69)
  expect(stereo(8, 12, 1).estimate).toBeCloseTo(6.86)
  expect(stereo(8, 20, 1).estimate).toBeGreaterThan(stereo(8, 12, 1).estimate)
})
test('a closure moves intermediate poses while anchoring the start', () => {
  expect(loopPose(0, -0.8)).toEqual({ x: 0, y: 0 })
  expect(loopPose(8, 0).x - loopPose(8, -0.8).x).toBeCloseTo(0.4)
  expect(loopPose(16, -0.8)).toEqual({ x: 0, y: 0 })
  expect(loopPose(16, -2.8).x).toBeCloseTo(-2)
})
test('inflating the grid rules out touching either passage', () => {
  for (const [radius, count] of [
    [1, 23],
    [1.5, 37],
    [2, 37],
    [2.5, 0],
  ]) {
    const { path, blocked } = route(radius)
    expect(path.length).toBe(count)
    for (const i of path) expect(blocked[i]).toBe(false)
  }
})
test('a longer lookahead trades accuracy for time', () => {
  const short = delivery(0.5, false).at(-1)!,
    long = delivery(2.5, false).at(-1)!
  expect(short.time).toBeCloseTo(11.7)
  expect(short.peak).toBeCloseTo(0.095, 3)
  expect(long.time).toBeCloseTo(10.3)
  expect(long.peak).toBeCloseTo(0.69)
})
test('all offered lookaheads reach the goal or stop before the crate', () => {
  for (const look of [0.5, 1, 1.5, 2, 2.5]) {
    const goal = delivery(look, false).at(-1)!
    expect(Math.hypot(goal.x - 8, goal.y - 4)).toBeLessThan(0.05)
    const stopped = delivery(look, true).at(-1)!
    expect(stopped.x).toBeGreaterThanOrEqual(5.6)
    expect(stopped.x).toBeLessThan(5.66)
  }
})
