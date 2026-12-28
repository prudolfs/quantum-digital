// Fixed 1 KiB writes. A cooperative writer resumes when the queue drains.
export function streamTrace(
  producer: number,
  consumer: number,
  respect: boolean,
) {
  let queued = 0,
    waiting = false,
    pauses = 0,
    written = 0
  return Array.from({ length: 81 }, (_, tick) => {
    if (tick > 0) {
      const reads =
        Math.floor((tick * consumer) / 10) -
        Math.floor(((tick - 1) * consumer) / 10)
      queued = Math.max(0, queued - reads)
      if (!queued) waiting = false
      if (
        tick <= 60 &&
        !waiting &&
        Math.floor((tick * producer) / 10) >
          Math.floor(((tick - 1) * producer) / 10)
      ) {
        queued++
        written++
        if (respect && queued >= 8) {
          waiting = true
          pauses++
        }
      }
    }
    return { queued, waiting: waiting && tick < 60, pauses, written }
  })
}

export type Velocity = { x: number; y: number }
export function position(v: Velocity, time: number) {
  const y = 160 + v.y * time
  return { x: 48 + v.x * time, y: y > 292 ? 584 - y : y < 28 ? 56 - y : y }
}

export function trajectory(v: Velocity) {
  const duration = 4
  const end = position(v, duration)
  const hit = v.y ? 132 / Math.abs(v.y) : duration
  const wall = { x: 48 + v.x * hit, y: v.y > 0 ? 292 : 28 }
  return `M48 160 ${hit < duration ? `L${wall.x} ${wall.y}` : ''}L${end.x} ${end.y}`
}
