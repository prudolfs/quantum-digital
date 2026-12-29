// Planar metres and seconds. Replace two metres on either side of the
// waypoint with a quadratic Bézier. The incoming and outgoing tangents
// match the straights, so the velocity is continuous at both joins.
export function trajectory(x: number, y: number, limit: number) {
  const before = Math.hypot(x, y),
    after = Math.hypot(12 - x, y)
  const ux = x / before,
    uy = y / before,
    vx = (12 - x) / after,
    vy = -y / after
  const bend = Math.hypot(vx - ux, vy - uy)
  // Acceleration magnitude = speed² * |v - u| / 4. Cap it at 2 m/s².
  const cruise = Math.min(limit, Math.sqrt(8 / bend))
  const duration = (before + after) / cruise
  function at(time: number) {
    const s = Math.min(before + after, Math.max(0, time * cruise))
    const offset = s - before
    const sharp = {
      x: x + offset * (offset < 0 ? ux : vx),
      y: y + offset * (offset < 0 ? uy : vy),
    }
    if (Math.abs(offset) > 2)
      return { ...sharp, sharp, speed: cruise, accel: 0 }
    const t = (offset + 2) / 4,
      a = -2 * (1 - t) ** 2,
      b = 2 * t * t
    return {
      x: x + a * ux + b * vx,
      y: y + a * uy + b * vy,
      sharp,
      speed: cruise * Math.hypot((1 - t) * ux + t * vx, (1 - t) * uy + t * vy),
      accel: (cruise ** 2 * bend) / 4,
    }
  }
  return { at, cruise, duration, corner: before / cruise }
}

// Three passes with four exposures each. The centres form a Cartesian
// product, so the union area is the product of two clipped interval unions.
function covered(centres: number[], width: number, extent: number) {
  let right = 0,
    length = 0
  for (const c of centres) {
    const end = Math.min(extent, c + width / 2)
    length += Math.max(0, end - Math.max(right, c - width / 2))
    right = end
  }
  return length
}
export function footprint(height: number, angle: number, spacing: number) {
  const width = 2 * height * Math.tan((angle * Math.PI) / 360)
  const xs = [2, 6, 10, 14],
    ys = [6 - spacing, 6, 6 + spacing]
  const area = covered(xs, width, 16) * covered(ys, width, 12)
  return {
    width,
    xs,
    ys,
    area,
    percent: (100 * area) / 192,
    mmPerPixel: (width * 1000) / 2000,
  }
}

// Invented electrical load for the lesson. Constant airspeed, no climbs,
// turns or takeoff costs. Wind applies only on the straight return leg.
export const power = (speed: number) => 120 + 5 * speed ** 2
export const initialWh = 12,
  reserveWh = 2
export function budget(
  speed: number,
  extra: boolean,
  distance = 240,
  wind = 0,
) {
  const watts = power(speed)
  const outbound = (distance + (extra ? 120 : 0)) / speed
  const ground = speed - wind
  const home = ground > 0 ? distance / ground : Infinity
  const seconds = outbound + home
  const remaining = (time: number) => initialWh - (watts * time) / 3600
  const margin = remaining(seconds) - reserveWh
  return { watts, outbound, home, ground, seconds, remaining, margin }
}

// Scheduled exposures correspond to row centres on a 1 m/s pass.
// The position estimate arrives 100 ms behind simulated truth.
export const rows = [2, 4, 6, 8]
export function inspection(lag: number, delay: number) {
  const at = (time: number) => ({
    command: time,
    truth: Math.max(0, time - lag),
    estimate: Math.max(0, time - lag - 0.1),
  })
  const captures = rows.map((row) => {
    const time = row + delay
    const pose = at(time)
    const error = pose.truth - row
    return { row, time, ...pose, error, hit: Math.abs(error) <= 0.25 }
  })
  return { at, captures }
}
