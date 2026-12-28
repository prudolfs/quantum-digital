import { expect, test } from 'vitest'
import { flight, raceAt, ticksPerSecond } from './motion-model'

test('the elapsed-time runner covers the same distance at each frame rate', () => {
  for (const fps of [15, 30, 60, 90])
    expect(raceAt(fps, 3)).toEqual({
      frames: fps * 3,
      fixed: fps * 6,
      elapsed: 360,
      dropped: 0,
    })
  expect(raceAt(30, 0.01).frames).toBe(0)
})
test('the first update after a stall recovers elapsed distance', () => {
  expect(raceAt(60, 1.4, true)).toEqual({
    frames: 60,
    fixed: 120,
    elapsed: 120,
    dropped: 24,
  })
  expect(raceAt(60, 1.5, true)).toEqual({
    frames: 66,
    fixed: 132,
    elapsed: 180,
    dropped: 24,
  })
})
test('thrust changes velocity only during the burn and positions wrap', () => {
  const path = flight(-90, 0.5)
  const cutoff = path[ticksPerSecond / 2]
  expect(cutoff).toMatchObject({ thrust: false, vx: 60, vy: -90 })
  expect(path.at(-1)).toMatchObject({ vx: 60, vy: -90 })
  expect(path.every(({ x, y }) => x >= 0 && x < 576 && y >= 0 && y < 320)).toBe(
    true,
  )
  expect(flight(180, 0.5).at(-1)?.vx).toBe(-30)
  expect(flight(45, 0).at(-1)).toMatchObject({ vx: 60, vy: 0, x: 384, y: 160 })
})
