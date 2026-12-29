export type Pose = { x: number; y: number; heading: number }
export const origin: Pose = { x: 0, y: 0, heading: 0 }

// Metres and radians, counterclockwise positive. Wheel distances are signed.
export function advance(
  pose: Pose,
  left: number,
  right: number,
  width: number,
): Pose {
  const turn = (right - left) / width
  const half = turn / 2
  const chord = ((left + right) / 2) * (half === 0 ? 1 : Math.sin(half) / half)
  return {
    x: pose.x + chord * Math.cos(pose.heading + half),
    y: pose.y + chord * Math.sin(pose.heading + half),
    heading: pose.heading + turn,
  }
}

export function toWorld(pose: Pose, forward: number, lateral: number) {
  const c = Math.cos(pose.heading),
    s = Math.sin(pose.heading)
  return {
    x: pose.x + c * forward - s * lateral,
    y: pose.y + s * forward + c * lateral,
  }
}

export const tick = 0.05
export const patchStart = 6.6,
  patchEnd = 7.4
// Four 2 m runs at 0.5 m/s, each followed by a one-second quarter turn.
// The encoder-based estimate assumes nominal radii and perfect contact.
export function square(radiusError: number, slip: number) {
  let truth = origin,
    estimate = origin
  const track = 0.4
  const frames = [{ truth, estimate, time: 0 }]
  for (let i = 0; i < 400; i++) {
    const turning = i % 100 >= 80
    const right = turning ? ((track * Math.PI) / 4) * tick : 0.5 * tick
    const left = turning ? -right : right
    const inPatch = i * tick >= patchStart && i * tick < patchEnd
    estimate = advance(estimate, left, right, track)
    truth = advance(
      truth,
      left,
      right * (1 + radiusError) * (inPatch ? 1 - slip : 1),
      track,
    )
    frames.push({ truth, estimate, time: (i + 1) * tick })
  }
  return frames
}

export function staleHit(speed: number, delayMs: number) {
  const captureX = 1,
    wall = 4
  const range = wall - captureX
  const receiptX = captureX + (speed * delayMs) / 1000
  return { captureX, receiptX, range, wall, late: receiptX + range }
}

// Replay the same absolute readings for every choice of confidence.
const noise = [-3, 2, 1, -2, 4, -1, -3, 2, 0, -2]
export function headings(processVariance: number, fixVariance: number) {
  let estimate = 0,
    variance = 3
  return noise.map((offset, i) => {
    const truth = (i + 1) * 4
    const gyro = (i + 1) * 5
    const fix = truth + offset
    const predicted = estimate + 5
    const prior = variance + processVariance
    const gain = prior / (prior + fixVariance)
    estimate = predicted + gain * (fix - predicted)
    variance = (1 - gain) * prior
    return { truth, gyro, fix, predicted, prior, gain, estimate, variance }
  })
}
