import { expect, test } from 'vitest'
import {
  bridge,
  climb,
  controller,
  dutySpeed,
  encoder,
  windingCurrent,
} from './motors'

test('the winding current is continuous through switch-off', () => {
  expect(windingCurrent(-1)).toBe(2)
  expect(windingCurrent(0)).toBe(2)
  expect(windingCurrent(2)).toBeCloseTo(2 / Math.E)
})
test('reversing polarity takes time and braking beats coasting', () => {
  expect(bridge('Reverse', 0).rpm).toBe(60)
  expect(bridge('Reverse', 1).rpm).toBeLessThan(0)
  expect(bridge('Brake', 1).rpm).toBeLessThan(bridge('Coast', 1).rpm)
  expect(bridge('Forward', 1).angle).toBeCloseTo(360)
  expect(dutySpeed(20)).toBe(0)
  expect(dutySpeed(50)).toBe(30)
})
test('a stalled wheel draws current without doing mechanical work', () => {
  expect(climb(20, 2)).toMatchObject({ stalled: true, amps: 2, watts: 0 })
  expect(climb(20, 4).rpm).toBeCloseTo(100.48)
  expect(climb(20, 4).amps).toBeCloseTo(1.3)
  expect(climb(20, 8).rpm).toBeLessThan(climb(20, 4).rpm)
})
const estimates = (ms: number) =>
  [0, 1, 2, 3].map((i) => encoder(15, ms, i).estimate)

test('encoder windows include a boundary edge only once', () => {
  expect(estimates(100)).toEqual([0, 30, 0, 30])
  expect(estimates(500)).toEqual([12, 18, 12, 18])
  expect(encoder(15, 200, 0).estimate).toBe(15)
})
test('the load causes a speed error and integral action closes it', () => {
  expect(controller(1, 0, 0, 20)[60].speed).toBeCloseTo(50)
  expect(controller(1, 4, 0, 20)[60].speed).toBeCloseTo(60, 1)
  expect(controller(1, 4, 0.05, 20)[21].command).toBeCloseTo(68)
  expect(controller(1, 4, 0, 0).every((s) => s.speed === 60)).toBe(true)
})
test('conditional integration reduces overshoot at the same command limit', () => {
  const free = controller(1, 4, 0, 35, 75)
  const guarded = controller(1, 4, 0, 35, 75, true)
  expect(free.every((s) => s.command <= 75)).toBe(true)
  expect(free[60].integral).toBeGreaterThan(140)
  expect(guarded[60].integral).toBeLessThan(4)
  expect(free[80].speed).toBeCloseTo(74.6, 1)
  expect(guarded[80].speed).toBeCloseTo(60.76)
})
