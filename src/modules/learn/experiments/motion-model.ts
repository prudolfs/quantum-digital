export function raceAt(fps: number, time: number, stall = false) {
  // Skip callbacks for 400 ms after the first second. The next delivered
  // frame sees the full elapsed interval, including the missed callbacks.
  const scheduled = Math.floor(time * fps + 1e-8)
  const skipped = stall ? Math.round(fps * 0.4) : 0
  const dropped = Math.min(skipped, Math.max(0, scheduled - fps))
  const frames = scheduled - dropped
  const lastFrame = frames === fps ? fps : scheduled
  const fixed = frames * 2
  const elapsed = (lastFrame * 120) / fps
  return { frames, fixed, elapsed, dropped }
}

export const flightDuration = 4
export const ticksPerSecond = 120
const wrap = (value: number, span: number) => ((value % span) + span) % span
export function flight(heading: number, burn: number) {
  const cutoff = Math.round(burn * ticksPerSecond)
  const angle = (heading * Math.PI) / 180
  const ax = 180 * Math.cos(angle)
  const ay = 180 * Math.sin(angle)
  let x = 144,
    y = 160,
    vx = 60,
    vy = 0
  return Array.from(
    { length: flightDuration * ticksPerSecond + 1 },
    (_, tick) => {
      if (tick > 0) {
        if (tick <= cutoff) {
          vx += ax / ticksPerSecond
          vy += ay / ticksPerSecond
        }
        x = wrap(x + vx / ticksPerSecond, 576)
        y = wrap(y + vy / ticksPerSecond, 320)
      }
      return { x, y, vx, vy, thrust: tick < cutoff }
    },
  )
}
