import { expect, test } from 'vitest'
import {
  rail,
  flight,
  rest,
  gravity,
  massWithCamera,
  brakeThrust,
} from './models'

test('startup crosses the reset threshold only above a quarter ohm', () => {
  expect(rail(0.4, 0).low).toBe(false)
  expect(rail(0.4, 0.4)).toEqual({ current: 2, voltage: 4.2, low: true })
  expect(rail(0.25, 1)).toEqual({ current: 2, voltage: 4.5, low: false })
  expect(rail(0.26, 1).low).toBe(true)
  expect(rail(0.4, 1.2).low).toBe(false)
})

test('balance holds a stationary craft but preserves a descent', () => {
  const m = massWithCamera
  expect(flight(rest, 1, gravity, 1)).toEqual(rest)
  const falling = flight(rest, m, gravity, 1)
  expect(falling.height).toBeCloseTo(-0.8175, 6)
  expect(falling.speed).toBeCloseTo(-1.635, 6)
  expect(flight(rest, m, 11.772, 1).height).toBeCloseTo(0)
  const coast = flight(falling, m, m * gravity, 1)
  expect(coast.speed).toBe(falling.speed)
  expect(coast.height).toBeCloseTo(-2.4525)
  const stopped = flight(coast, m, brakeThrust(m, coast.speed), 1)
  expect(stopped.speed).toBeCloseTo(0)
  expect(stopped.height).toBeCloseTo(-3.27)
})
