import { advance, origin, tick } from './mobile'

export const cols = 31,
  rows = 15
export const cell = (x: number, y: number) => y * cols + x
const wall = (x: number, y: number) =>
  (x === 14 && Math.abs(y - 7) > 1) ||
  x === 27 ||
  (x === 21 && y >= 2 && y <= 4)

// Walk from boundary to boundary. Only the first return marks an obstacle.
export function scan(behind: boolean, angle: number) {
  const cells = Array.from(
    { length: cols * rows },
    (): 'unknown' | 'free' | 'hit' => 'unknown',
  )
  function ray(start: number, degrees: number) {
    const a = (degrees * Math.PI) / 180
    const dx = Math.cos(a),
      dy = Math.sin(a)
    let x = start,
      y = 7
    while (x < cols && y >= 0 && y < rows) {
      const id = cell(x, y)
      if (wall(x, y)) {
        cells[id] = 'hit'
        break
      }
      cells[id] = 'free'
      const nextX = (x - start + 0.5) / dx
      const nextY = (Math.abs(y - 7) + 0.5) / Math.abs(dy)
      if (nextX <= nextY) x++
      if (nextY <= nextX) y += Math.sign(dy)
    }
    return { x, y }
  }
  if (behind) for (let d = -70; d <= 70; d++) ray(5, d)
  const start = behind ? 17 : 5
  for (let d = -70; d < angle; d++) ray(start, d)
  const end = ray(start, angle)
  return { cells, start, end }
}

export function stereo(depth: number, baselineCm: number, shift: number) {
  const product = (400 * baselineCm) / 100
  const disparity = product / depth
  return { disparity, estimate: product / (disparity + shift) }
}

// Equal confidence in every translation increment, fixed headings and start.
// A hard endpoint constraint shares the residual equally across increments.
export function loopPose(step: number, correction: number) {
  const progress = step / 16
  return {
    x:
      Math.max(0, Math.min(step, 5, 13 - step)) + progress * (0.8 + correction),
    y: Math.min(3, Math.max(0, step - 5), 16 - step),
  }
}

// Wall squares span x = 14.5…15.5 with a three-cell opening around row 9.
const wallDistance = (x: number, y: number) =>
  Math.hypot(
    Math.max(0, Math.abs(x - 15) - 0.5),
    Math.max(0, Math.min(y - 7.5, 10.5 - y), 4.5 - y),
  )
export function route(radius: number) {
  const blocked = Array.from({ length: cols * rows }, (_, i) => {
    const x = i % cols,
      y = Math.floor(i / cols)
    return (
      Math.min(
        wallDistance(x, y),
        x + 0.5,
        cols - 0.5 - x,
        y + 0.5,
        rows - 0.5 - y,
      ) <= radius
    )
  })
  const start = cell(4, 9),
    goal = cell(26, 9)
  const prev = new Map([[start, -1]])
  const queue = [start]
  for (const id of queue) {
    if (id === goal) break
    const x = id % cols
    for (const next of [id + 1, id - 1, id - cols, id + cols]) {
      if (
        blocked[next] === false &&
        Math.abs((next % cols) - x) <= 1 &&
        !prev.has(next)
      ) {
        prev.set(next, id)
        queue.push(next)
      }
    }
  }
  const path: number[] = []
  if (prev.has(goal))
    for (let id = goal; id !== -1; id = prev.get(id)!) path.unshift(id)
  return { blocked, path }
}

// Aisle centreline in metres. Advance 5 cm per tick at 1 m/s.
export function aisle(s: number) {
  return {
    x: Math.min(4, s) + Math.max(0, s - 8),
    y: Math.min(4, Math.max(0, s - 4)),
  }
}
const stations = Array.from({ length: 241 }, (_, i) => aisle(i * tick))
export function delivery(lookahead: number, blocked: boolean) {
  let pose = origin,
    nearest = 0,
    peak = 0
  const frames = []
  for (let i = 0; i <= 320; i++) {
    const distance = (p: (typeof stations)[number]) =>
      Math.hypot(p.x - pose.x, p.y - pose.y)
    for (let j = nearest + 1; j < stations.length; j++)
      if (distance(stations[j]) < distance(stations[nearest])) nearest = j
    const target = aisle(Math.min(12, nearest * tick + lookahead))
    const error = distance(stations[nearest])
    peak = Math.max(peak, error)
    frames.push({ ...pose, target, peak, time: i * tick })
    if (distance(stations[240]) < 0.05 || (blocked && pose.x >= 5.6)) break
    const lateral =
      (target.y - pose.y) * Math.cos(pose.heading) -
      (target.x - pose.x) * Math.sin(pose.heading)
    const curvature = (2 * lateral) / distance(target) ** 2
    pose = advance(
      pose,
      tick * (1 - 0.2 * curvature),
      tick * (1 + 0.2 * curvature),
      0.4,
    )
  }
  return frames
}
