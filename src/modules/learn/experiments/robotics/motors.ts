// The rotor is held still. 6 V, 3 Ω and 6 mH give 2 A and a 2 ms time constant.
// Start at steady current, then open the transistor at t = 0.
export const windingCurrent = (ms: number) => 2 * Math.exp(-Math.max(0, ms) / 2)

export const modes = ['Forward', 'Reverse', 'Coast', 'Brake'] as const
export type Drive = (typeof modes)[number]

// Compare identical runs from +60 rpm. Integrate the exponential speed curve
// analytically so the wheel angle is independent of playback frame rate.
export function bridge(mode: Drive, t: number) {
  const target = mode === 'Forward' ? 60 : mode === 'Reverse' ? -60 : 0
  const tau = mode === 'Coast' ? 1.5 : mode === 'Brake' ? 0.16 : 0.36
  const decay = Math.exp(-t / tau)
  return {
    rpm: target + (60 - target) * decay,
    angle: 6 * (target * t + (60 - target) * tau * (1 - decay)),
  }
}

export function dutySpeed(percent: number) {
  // Fixed load equivalent to 20% duty and 100 rpm unloaded at full drive.
  return Math.max(0, percent - 20)
}

export function climb(degrees: number, ratio: number) {
  const demand = 0.04 + 0.05 * 9.81 * Math.sin((degrees * Math.PI) / 180)
  const torque = Math.min(0.1, demand / (0.8 * ratio))
  const amps = torque / 0.05
  const shaft = Math.max(0, (6 - 3 * amps) / 0.05)
  const wheelTorque = torque * ratio * 0.8
  const rpm = (shaft * 30) / Math.PI / ratio
  return {
    demand,
    wheelTorque,
    amps,
    rpm,
    watts: (wheelTorque * shaft) / ratio,
    stalled: shaft === 0,
  }
}

export const edgesPerTurn = 20
export function encoder(rpm: number, windowMs: number, index: number) {
  const turnsPerMs = rpm / 60000
  const edgesPerWindow = turnsPerMs * edgesPerTurn * windowMs
  // Each window excludes its left endpoint and includes its right endpoint.
  const edges =
    Math.floor((index + 1) * edgesPerWindow + 1e-9) -
    Math.floor(index * edgesPerWindow + 1e-9)
  return { edges, estimate: (edges * 60000) / (edgesPerTurn * windowMs) }
}

export const target = 60
export const dt = 0.05
export const loadStart = 1,
  loadEnd = 3
export function controller(
  p: number,
  i: number,
  d: number,
  load: number,
  limit = 100,
  protect = false,
) {
  let speed = target,
    prev = target,
    integral = 0
  return Array.from({ length: 121 }, (_, step) => {
    const t = step * dt
    const disturbance = t >= loadStart && t < loadEnd ? load : 0
    const error = target - speed
    const raw = target + p * error + integral - (d * (speed - prev)) / dt
    const command = Math.max(0, Math.min(limit, raw))
    const frame = { t, speed, command, integral }
    if (!protect || (raw - command) * error <= 0) integral += i * error * dt
    prev = speed
    speed = Math.max(0, speed + 0.2 * (command - disturbance - speed))
    return frame
  })
}
