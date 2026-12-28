import {
  lab,
  blue,
  mint,
  gold,
  violet,
  muted,
  series,
  dot,
  trace,
  grip,
  line,
  label,
  type Point,
} from '../stage'

// Unit mass with acceleration -4x. Expand the midpoint and RK4 stages
// for this linear oscillator to keep the four update rules comparable.
export function integrate(method: number, steps: number, h: number) {
  let x = 1,
    v = 0
  for (let i = 0; i < steps; i++) {
    const a = -4 * x
    if (method === 1) {
      v += h * a
      x += v * h
      continue
    }
    const linear = method === 3 ? h - (4 * h ** 3) / 6 : h
    const scale =
      method === 0 ? 1 : 1 - 2 * h * h + (method === 3 ? (16 * h ** 4) / 24 : 0)
    x = x * scale + v * linear
    v = v * scale + a * linear
  }
  return { x, energy: x * x + (v * v) / 4 }
}
export const Integration = lab({
  title: 'Which spring gains energy as you wait?',
  hint: 'All four springs start at rest at the same displacement. Compare each dot with the exact solution in the dashed bounds. Read energy relative to its starting value.',
  duration: 4,
  start: 2,
  controls: [['Updates per second', 5, 60, 10]],
  drag: (_, { x }) => [x / 9],
  draw: ([fps], t) => {
    const n = Math.floor(t * fps),
      values = series(4, (i) => integrate(i, n, 1 / fps))
    const width = 178 / Math.max(1, ...values.map((s) => Math.sqrt(s.energy)))
    return {
      scene: (
        <>
          {values.map(({ x }, i) => (
            <g key={i} transform={`translate(0 ${44 + i * 70})`}>
              {label(68, 0, ['Euler', 'Semi', 'RK2', 'RK4'][i])}
              {line(140, 0, 530, 0)}
              {line(335 - width, -16, 335 - width, 16, muted, 2, true)}
              {line(335 + width, -16, 335 + width, 16, muted, 2, true)}
              <circle
                cx={335 + Math.cos((2 * n) / fps) * width}
                r="18"
                stroke={muted}
                fill="none"
                strokeWidth="2"
              />
              {dot(335 + x * width, 0, 12, [gold, violet, blue, mint][i])}
            </g>
          ))}
        </>
      ),
      stats: {
        'Euler E': values[0].energy.toFixed(2) + '×',
        'Semi E': values[1].energy.toFixed(2) + '×',
        'RK4 E': values[3].energy.toFixed(2) + '×',
      },
    }
  },
})

export function rope(x: number, y: number, passes: number, ticks: number) {
  const points = series(11, (i) => ({
    x: x + i * 18,
    y,
    oldX: x + i * 18,
    oldY: y,
  }))
  for (let tick = 0; tick < ticks; tick++) {
    for (const p of points.slice(1)) {
      const u = p.x,
        v = p.y
      p.x += (u - p.oldX) * 0.989
      p.y += (v - p.oldY) * 0.989 + 430 / 3600
      p.oldX = u
      p.oldY = v
    }
    for (let pass = 0; pass < passes; pass++)
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1],
          b = points[i],
          dx = b.x - a.x,
          dy = b.y - a.y
        const k =
          (1 - 18 / Math.max(0.001, Math.hypot(dx, dy))) / (i === 1 ? 1 : 2)
        if (i !== 1) {
          a.x += dx * k
          a.y += dy * k
        }
        b.x -= dx * k
        b.y -= dy * k
      }
  }
  return points.map((p) => [p.x, p.y] as Point)
}
export const Rope = lab({
  title: 'How rigid is a rope made of distance constraints?',
  hint: 'Move the pinned end and play the fall. Each stick should be 18 px long. Scrub back to the same point with more solver passes and inspect the stretch.',
  duration: 3,
  start: 0.65,
  controls: [
    ['Pin X', 192, 365, 254],
    ['Pin Y', 20, 70, 43],
    ['Solver passes', 1, 16, 2],
  ],
  drag: ([, , p], { x, y }) => [x, y, p],
  draw: ([x, y, p], t) => {
    const points = rope(x, y, p, Math.round(t * 60))
    const length = points
      .slice(1)
      .reduce(
        (sum, [u, v], i) =>
          sum + Math.hypot(u - points[i][0], v - points[i][1]),
        0,
      )
    return {
      scene: (
        <>
          <path
            d={`M${x - 180} ${y}a180 180 0 0 0 360 0`}
            stroke={muted}
            strokeDasharray="5 6"
            fill="none"
          />
          {trace(points, blue, 5)}
          {points.map(([u, v], i) => (
            <g key={i}>{dot(u, v, i === 10 ? 13 : 6)}</g>
          ))}
          {grip(x, y)}
        </>
      ),
      stats: {
        Rest: '180 px',
        Length: length.toFixed(1) + ' px',
        Stretch: (length - 180).toFixed(1) + ' px',
      },
    }
  },
})
