import { expect, test } from 'vitest'
import {
  bufferedRail,
  divider,
  lightReading,
  resistor,
  switchSamples,
} from './electronics'

test('the 5 V resistor converts electrical power and doubling resistance halves it', () => {
  expect(resistor(500)).toEqual({ amps: 0.01, watts: 0.05 })
  expect(resistor(1000).watts).toBe(0.025)
})
test('a parallel load lowers the midpoint and raises source current', () => {
  expect(divider(10, 10).volts).toBe(2.5)
  const loaded = divider(10, 10, 10)
  expect(loaded.lower).toBe(5)
  expect(loaded.volts).toBeCloseTo(5 / 3)
  expect(loaded.milliamps).toBeCloseTo(1 / 3)
})
test('a capacitor starts charged, crosses the threshold during a long pulse and recovers', () => {
  expect(bufferedRail(0, 20, 100)).toBeCloseTo(4.92)
  expect(bufferedRail(20, 20, 100)).toBeCloseTo(4.64)
  expect(bufferedRail(120, 120, 100)).toBeCloseTo(4.236)
  expect(bufferedRail(200, 20, 100)).toBeGreaterThan(4.91)
  expect(bufferedRail(10, 20, 0)).toBe(4.2)
})
const count = (wait: number, pull = true) =>
  switchSamples(pull, wait)[100].count

test('a stable interval rejects bounce but can merge presses', () => {
  expect(count(0)).toBe(6)
  expect(count(5)).toBe(2)
  expect(count(20)).toBe(1)
  expect(count(0, false)).toBeGreaterThan(6)
})
test('ADC uses eight bins, including the last bin below clipping', () => {
  expect(lightReading(50, 5)).toEqual({
    sensor: 10,
    volts: 2.5,
    code: 4,
    clipped: false,
  })
  expect(lightReading(0, 5).code).toBe(7)
  expect(lightReading(0, 5).clipped).toBe(false)
  expect(lightReading(0, 3.3).clipped).toBe(true)
})
