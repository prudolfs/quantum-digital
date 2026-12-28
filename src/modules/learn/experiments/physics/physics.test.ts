import { expect, test } from 'vitest'
import { search } from './search'
import { impact } from './dynamics'
import { integrate, rope } from './integration'

test('A* rejects blocked diagonals, reopens a cheaper detour and reports no route', () => {
  const map = Array<number>(98).fill(1)
  expect(search(map, false, 98).cost).toBe(11)
  map[44] = 4
  const detour = search(map, false, 98)
  expect(detour.route).not.toContain(44)
  expect(detour.cost).toBeCloseTo(9 + 2 * Math.SQRT2)
  for (const i of [42, 44, 29, 57]) map[i] = 0
  expect(search(map, false, 98).route).toEqual([])
  expect(search(map, true, 98).route[0]).toBe(54)
  expect(search(map, true, 1).closed.size).toBe(1)
})

test('billiard impulses conserve both momentum components and only elastic hits conserve energy', () => {
  for (const offset of [-60, -5, 0, 45]) {
    for (const mass of [0.5, 1, 4]) {
      for (const restitution of [0, 0.5, 1]) {
        const p = impact(offset, mass, restitution)
        expect(p.ax + mass * p.bx).toBeCloseTo(130)
        expect(p.ay + mass * p.by).toBeCloseTo(0)
        if (restitution === 1) expect(p.energy).toBeCloseTo(8450)
        else expect(p.energy).toBeLessThan(8450)
      }
    }
  }
})
test('the four oscillators compare energy over the same elapsed interval', () => {
  const [euler, semi, midpoint, rk4] = [0, 1, 2, 3].map((i) =>
    integrate(i, 40, 0.1),
  )
  expect(euler.energy).toBeGreaterThan(4)
  expect(semi.energy).toBeLessThan(1.2)
  expect(midpoint.energy).toBeGreaterThan(1)
  expect(rk4.x).toBeCloseTo(Math.cos(8), 3)
  expect(rk4.energy).toBeCloseTo(1, 3)
})
function ropeLength(passes: number) {
  const points = rope(260, 50, passes, 41)
  expect(points[0]).toEqual([260, 50])
  return points
    .slice(1)
    .reduce(
      (n, [x, y], i) => n + Math.hypot(x - points[i][0], y - points[i][1]),
      0,
    )
}
test('extra constraint passes reduce stretch while leaving the rope anchor fixed', () => {
  expect(ropeLength(16)).toBeLessThan(ropeLength(1))
})
