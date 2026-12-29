import { rail } from './models'

export function resistor(ohms: number) {
  const amps = 5 / ohms
  return { amps, watts: 5 * amps }
}

// Both divider resistances and the optional load are in kΩ.
export function divider(top: number, bottom: number, load?: number) {
  const lower = load === undefined ? bottom : (bottom * load) / (bottom + load)
  return {
    lower,
    volts: (5 * lower) / (top + lower),
    milliamps: 5 / (top + lower),
  }
}

// The shared rail starts at its idle equilibrium. A 2 A pulse begins at t = 0.
// Ω × mF gives ms. The capacitor voltage is continuous across both load steps.
export function bufferedRail(ms: number, pulse: number, millifarads: number) {
  const idle = rail(0.4, 0).voltage
  const loaded = rail(0.4, 0.8).voltage
  if (!millifarads) return ms < pulse ? loaded : idle
  const tau = 0.4 * millifarads
  const minimum =
    loaded + (idle - loaded) * Math.exp(-Math.min(ms, pulse) / tau)
  return ms <= pulse
    ? minimum
    : idle + (minimum - idle) * Math.exp(-(ms - pulse) / tau)
}

// Two deliberate presses, sampled once per ms. Low means closed.
export const contacts = [10, 11, 13, 15, 16, 40, 41, 43, 59, 60, 62, 81]
export function switchSamples(pullUp: boolean, wait: number) {
  let pressed = false,
    candidate = false,
    accepted = false,
    since = 0,
    count = 0
  return Array.from({ length: 101 }, (_, ms) => {
    if (contacts.includes(ms)) pressed = !pressed
    const raw = pressed || (!pullUp && (ms * 13) % 23 < 8)
    if (raw !== candidate) {
      candidate = raw
      since = ms
    }
    if (raw !== accepted && ms - since >= wait) {
      accepted = raw
      if (accepted) count++
    }
    return { ms, raw, accepted, count }
  })
}

export function lightReading(shade: number, reference: number) {
  const sensor = 1 + shade * 0.18
  const { volts } = divider(sensor, 10)
  const code = Math.min(7, Math.floor((volts / reference) * 8))
  return { sensor, volts, code, clipped: volts >= reference }
}
