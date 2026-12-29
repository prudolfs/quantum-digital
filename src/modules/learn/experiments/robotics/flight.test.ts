import { expect, test } from 'vitest'
import { tilt, direction, mix, cascade, horizon } from './flight'
import { gravity } from './models'

test('tilt trades height for forward acceleration at fixed thrust', () => {
  const level = tilt(0, false, 1)
  expect([level.x, level.z]).toEqual([0, 0])
  const fixed = tilt(30, false, 1)
  expect(fixed.z).toBeCloseTo(-0.657, 3)
  expect(fixed.forward).toBeCloseTo(4.905)
  expect(Math.hypot(fixed.forward, fixed.up)).toBeCloseTo(gravity)
  const held = tilt(30, true, 1)
  expect(held.thrust).toBeCloseTo(11.33)
  expect(held.z).toBe(0)
  expect(held.x).toBeGreaterThan(fixed.x)
})
test('yaw rotates the body command and preserves the map command', () => {
  expect(direction(90, true).east).toBeCloseTo(1)
  expect(direction(-90, true).east).toBeCloseTo(-1)
  expect(direction(180, true).north).toBeCloseTo(-1)
  expect(direction(90, false)).toEqual({ east: 0, north: 1 })
})
test('each unclipped pair changes one moment and preserves collective force', () => {
  for (const axis of [0, 1, 2]) {
    const m = mix(axis, 2.5, 1)
    expect(m.total).toBe(10)
    expect(m.torques).toEqual([60, 60, 8].map((n, i) => (axis === i ? n : 0)))
    expect(mix(axis, 2.5, -1).torques[axis]).toBe(-m.torques[axis])
  }
  expect(mix(2, 2.5, 1).motors.map((m) => m.force)).toEqual([
    1.5, 3.5, 1.5, 3.5,
  ])
})
test('rotor limits affect both torque and total force', () => {
  expect(mix(0, 3.5, 1)).toMatchObject({
    clipped: 2,
    total: 13,
    torques: [45, 0, 0],
  })
  expect(mix(1, 1, 2).motors.map((m) => m.force)).toEqual([0, 0, 3, 3])
})
test('rate lag changes rotation before pitch, velocity and position', () => {
  const fast = cascade(50),
    slow = cascade(350)
  expect(fast[0]).toEqual(slow[0])
  for (const i of [0, 1, 2, 3])
    expect(fast.findIndex((s, j) => s.actual[i] !== slow[j].actual[i])).toBe(
      4 - i,
    )
  expect(fast[5].actual[3]).toBeCloseTo(36.1, 1)
  expect(slow[5].actual[3]).toBeCloseTo(7.8, 1)
  expect(slow[100].actual[1]).toBeGreaterThan(1)
  expect(fast[600].actual[0]).toBeCloseTo(1)
})
test('gravity correction limits gyro drift but accepts sideways acceleration', () => {
  const still = horizon(0.5, 0, 1),
    moving = horizon(0.5, 2, 1)
  expect(still[600].gyro).toBe(3)
  expect(still[600].fused).toBeCloseTo(0.49)
  expect(moving[200]).toEqual(still[200])
  expect(moving[400].apparent).toBeCloseTo(11.52)
  expect(moving[400].fused).toBeCloseTo(10.47)
  expect(moving[401].apparent).toBe(0)
  expect(moving[600].fused).toBeLessThan(2)
  expect(horizon(0.5, 2, 0)[600].fused).toBeCloseTo(3)
})
