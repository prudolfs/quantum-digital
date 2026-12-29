import { gravity } from './models'

const radians = Math.PI / 180
export const dt = 0.01
const limit = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n))

// 1 kg, positive forward and upward, constant pitch and thrust from rest.
export function tilt(degrees: number, balanced: boolean, time: number) {
  const angle = degrees * radians
  const thrust = balanced ? gravity / Math.cos(angle) : gravity
  const forward = thrust * Math.sin(angle)
  const up = balanced ? gravity : thrust * Math.cos(angle)
  return {
    thrust,
    forward,
    up,
    x: 0.5 * forward * time * time,
    z: 0.5 * (up - gravity) * time * time,
  }
}

// Clockwise from north. Components of a one-metre command.
export function direction(yaw: number, body: boolean) {
  const angle = body ? yaw * radians : 0
  return { east: Math.sin(angle), north: Math.cos(angle) }
}

// Top view, clockwise from front left. Positive commands roll right,
// pitch nose down or yaw clockwise. Spin +1 is clockwise from above.
export const rotors = [
  { right: -1, front: 1, spin: 1 },
  { right: 1, front: 1, spin: -1 },
  { right: 1, front: -1, spin: 1 },
  { right: -1, front: -1, spin: -1 },
]
export const axes = ['Roll', 'Pitch', 'Yaw']
export function mix(axis: number, base: number, change: number) {
  const motors = rotors.map(({ right, front, spin }) => {
    const sign = -[right, front, spin][axis]
    const requested = base + change * sign
    const force = limit(requested, 0, 4)
    return { sign, force, clipped: force !== requested }
  })
  const total = motors.reduce((sum, m) => sum + m.force, 0)
  const torques = (['right', 'front', 'spin'] as const).map(
    (key, i) =>
      motors.reduce((sum, m, j) => sum - m.force * rotors[j][key], 0) *
      (i === 2 ? 2 : 15),
  )
  return {
    motors,
    total,
    torques,
    clipped: motors.filter((m) => m.clipped).length,
  }
}

// One horizontal axis near hover, nose-down positive. Angles in radians
// internally. A first-order response stands in for the rate controller.
export function cascade(lagMs: number) {
  let x = 0,
    v = 0,
    pitch = 0,
    rate = 0
  const response = 1 - Math.exp((-1000 * dt) / lagMs)
  return Array.from({ length: 601 }, (_, i) => {
    const speed = limit(1 - x, -1, 1)
    const angle = (2 * (speed - v)) / gravity
    const targetRate = 5 * (angle - pitch)
    const sample = {
      time: i * dt,
      target: [1, speed, angle / radians, targetRate / radians],
      actual: [x, v, pitch / radians, rate / radians],
    }
    x += v * dt
    v += gravity * pitch * dt
    pitch += rate * dt
    rate += (targetRate - rate) * response
    return sample
  })
}

// Level test rig. A sideways push produces a positive apparent roll.
// Each sample covers the preceding 10 ms, including the interval ending at 4 s.
export function horizon(bias: number, push: number, percent: number) {
  let fused = 0
  return Array.from({ length: 601 }, (_, i) => {
    const time = i * dt
    const apparent =
      i > 200 && i <= 400 ? Math.atan2(push, gravity) / radians : 0
    if (i) {
      const predicted = fused + bias * dt
      fused = predicted + (percent / 100) * (apparent - predicted)
    }
    return { time, gyro: bias * time, apparent, fused }
  })
}
