import { expect, test } from 'vitest'
import { trajectory, footprint, budget, inspection } from './missions'

test('the corner blends velocity while respecting both limits', () => {
  const path = trajectory(6, 6, 4)
  const bend = path.at(path.corner)
  expect(path.cruise).toBeCloseTo(2.38)
  expect(bend.speed).toBeCloseTo(1.68)
  expect(bend.accel).toBeCloseTo(2)
  expect(bend.sharp.y - bend.y).toBeCloseTo(0.71)
  for (const x of [3, 6, 9])
    for (const y of [0, 3, 6])
      for (const limit of [1, 2, 4]) {
        const p = trajectory(x, y, limit)
        expect(p.at(0).x).toBeCloseTo(0)
        expect(p.at(p.duration).x).toBeCloseTo(12)
        const t = p.corner - 2 / p.cruise
        expect(p.at(t - 0.0001).speed).toBeCloseTo(p.at(t + 0.0001).speed)
        for (let i = 0; i < 101; i++) {
          const sample = p.at((p.duration * i) / 100)
          expect(sample.speed).toBeLessThanOrEqual(limit + 1e-8)
          expect(sample.accel).toBeLessThanOrEqual(2 + 1e-8)
        }
      }
})
test('a straight route uses the selected speed without acceleration', () => {
  const path = trajectory(6, 0, 4)
  expect(path.at(path.corner)).toMatchObject({ x: 6, y: 0, speed: 4, accel: 0 })
})
test('frame unions count overlap once and clip to the canopy', () => {
  expect(footprint(3, 60, 4).area).toBeCloseTo(144)
  expect(footprint(4, 60, 4).percent).toBeCloseTo(100)
  expect(footprint(4, 60, 4).mmPerPixel).toBeCloseTo(2.31)
  expect(footprint(4, 60, 5).percent).toBeCloseTo(93.65)
  expect(footprint(4, 60, 2).percent).toBeLessThan(80)
  expect(footprint(6, 80, 5).area).toBeCloseTo(192)
})
test('the slower detour needs more energy despite drawing fewer watts', () => {
  const direct = budget(4, false),
    extra = budget(4, true),
    slow = budget(2, true)
  expect(direct.seconds).toBe(120)
  expect(direct.margin).toBeCloseTo(3.33)
  expect(extra.seconds).toBe(150)
  expect(slow.watts).toBeLessThan(extra.watts)
  expect(slow.margin).toBeCloseTo(-1.67)
})
test('wind changes the return leg and can exhaust the simulated battery', () => {
  expect(budget(4, false, 240, 2)).toMatchObject({
    outbound: 60,
    home: 120,
    margin: 0,
  })
  expect(budget(4, false, 140, 3).margin).toBeCloseTo(0.28)
  expect(budget(4, false, 150, 3).margin).toBeLessThan(0)
  expect(budget(4, false, 240, 3).remaining(300)).toBeLessThan(0)
})
test('tracking and camera delays move exposures in opposite directions', () => {
  const late = inspection(0, 0.6),
    lag = inspection(0.6, 0)
  expect(lag.at(4).estimate).toBeCloseTo(3.3)
  expect(lag.captures[1].error).toBeCloseTo(-0.6)
  expect(late.captures[1].time).toBeCloseTo(4.6)
  expect(late.captures[1].error).toBeCloseTo(0.6)
  expect(inspection(0.6, 0.6).captures.every((c) => c.hit)).toBe(true)
  expect(inspection(0, 0.25).captures.every((c) => c.hit)).toBe(true)
  expect(inspection(0, 0.3).captures.some((c) => c.hit)).toBe(false)
})
