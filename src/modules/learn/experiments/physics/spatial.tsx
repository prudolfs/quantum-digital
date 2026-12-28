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
  arrow,
  type Point,
} from '../stage'

function separatingAxis(a: Point[], b: Point[]) {
  return [a, b].some((poly) =>
    poly.some(([x, y], i) => {
      const [u, v] = poly[(i + 1) % poly.length]
      const project = ([px, py]: Point) => px * (y - v) + py * (u - x)
      const left = a.map(project),
        right = b.map(project)
      return (
        Math.max(...left) < Math.min(...right) ||
        Math.max(...right) < Math.min(...left)
      )
    }),
  )
}
export const Silhouette = lab({
  title: 'Can you fool a bounding box?',
  hint: 'Move the amber polygon until the dashed boxes overlap but a gap remains. The exact test projects both convex shapes onto each edge normal.',
  controls: [
    ['Center X', 94, 466, 358],
    ['Center Y', 84, 216, 198],
  ],
  drag: (_, { x, y }) => [x, y],
  draw: ([x, y]) => {
    const a: Point[] = [
      [107, 65],
      [195, 28],
      [268, 109],
      [217, 188],
      [136, 154],
    ]
    const b: Point[] = [
      [x - 90, y],
      [x + 4, y - 80],
      [x + 90, y + 35],
      [x + 10, y + 77],
    ]
    const gap = separatingAxis(a, b)
    return {
      scene: (
        <>
          {[a, b].map((p, i) => {
            const us = p.map((q) => q[0]),
              vs = p.map((q) => q[1]),
              l = Math.min(...us),
              top = Math.min(...vs)
            return (
              <g key={i} stroke={i ? gold : mint} strokeWidth="3">
                <rect
                  x={l}
                  y={top}
                  width={Math.max(...us) - l}
                  height={Math.max(...vs) - top}
                  fill="none"
                  strokeDasharray="5 6"
                />
                <polygon
                  points={p.join(' ')}
                  fill={i ? gold : mint}
                  fillOpacity={gap ? 0.18 : 0.5}
                />
              </g>
            )
          })}
          {grip(x, y)}
        </>
      ),
      stats: {
        Boxes: x - 90 <= 268 ? 'Overlap' : 'Miss',
        Polygons: gap ? 'Miss' : 'Hit',
        Axes: 9,
      },
    }
  },
})
export const Steering = lab({
  title: 'How tightly can the agent turn?',
  hint: 'Move the target above the initial course. Compare the desired direction with the curved path as you limit acceleration.',
  duration: 4,
  start: 1,
  controls: [
    ['Target X', 130, 505, 310],
    ['Target Y', 28, 260, 55],
    ['Limit (px/s²)', 65, 340, 122],
  ],
  drag: ([, , a], { x, y }) => [x, y, a],
  draw: ([gx, gy, limit], t) => {
    let x = 40,
      y = 215,
      vx = 112,
      vy = 0
    const path = series(241, (i) => {
      if (i) {
        const dx = gx - x,
          dy = gy - y,
          r = Math.hypot(dx, dy),
          gain = Math.min(3, 110 / Math.max(0.01, r))
        const ax = (dx * gain - vx) * 6,
          ay = (dy * gain - vy) * 6,
          k = Math.min(1, limit / Math.max(0.01, Math.hypot(ax, ay)))
        vx += (ax * k) / 60
        vy += (ay * k) / 60
        x += vx / 60
        y += vy / 60
      }
      return { x, y, vx, vy }
    })
    const p = path[Math.round(t * 60)]
    return {
      scene: (
        <>
          {line(40, 215, gx, gy, muted, 2, true)}
          {trace(
            path.map((q) => [q.x, q.y]),
            violet,
          )}
          {grip(gx, gy)}
          {arrow(p.x, p.y, p.vx * 0.48, p.vy * 0.48, mint)}
          {dot(p.x, p.y, 11)}
        </>
      ),
      stats: {
        Speed: Math.round(Math.hypot(p.vx, p.vy)) + ' px/s',
        Distance: Math.round(Math.hypot(gx - p.x, gy - p.y)) + ' px',
        Limit: limit + ' px/s²',
      },
    }
  },
})

export const Tiles = lab({
  title: 'Which tile sits under the pointer?',
  hint: 'Pick a diamond on the ground plane. Raise a block and move the teal marker around it. Tiles draw in increasing order of X + Y.',
  controls: [
    ['Tile X', 0, 6, 3],
    ['Tile Y', 0, 6, 3],
    ['Block height', 0, 4, 2],
  ],
  drag: ([, , h], { x, y }) => [
    Math.round((x - 280) / 68 + (y - 44) / 34),
    Math.round((y - 44) / 34 - (x - 280) / 68),
    h,
  ],
  draw: ([a, b, h]) => {
    // oxlint-disable-next-line unicorn/no-array-sort -- ES2022, fresh array
    const tiles = series(49, (i) => [i % 7, Math.floor(i / 7)]).sort(
      ([x, y], [u, v]) => x + y - u - v,
    )
    return {
      scene: (
        <>
          {tiles.map(([x, y]) => {
            const z = x === 3 && y === 3 ? h * 18 : 0
            return (
              <g
                key={x + ',' + y}
                transform={`translate(${280 + 34 * (x - y)} ${44 + 17 * (x + y)})`}
              >
                <path
                  d="M-34 0 0 -17 34 0 0 17Z"
                  fill={blue}
                  fillOpacity=".15"
                  stroke={blue}
                />
                {z > 0 && (
                  <>
                    <path d={`M-34 0v-${z}l34 17v${z}Z`} fill={violet} />
                    <path d={`M34 0v-${z}l-34 17v${z}Z`} fill={blue} />
                    <path
                      transform={`translate(0 -${z})`}
                      d="M-34 0 0 -17 34 0 0 17Z"
                      fill={gold}
                    />
                  </>
                )}
                {a === x && b === y && (
                  <>
                    {line(0, -z, 0, -z - 17, mint, 5)}
                    {dot(0, -z - 19, 10)}
                  </>
                )}
              </g>
            )
          })}
        </>
      ),
      stats: { 'Map X': a, 'Map Y': b, Depth: a + b },
    }
  },
})

export const Sound = lab({
  title: 'How long should the meter remember a beat?',
  hint: 'Scrub the generated signal. Each bar shows RMS over 20 ms. The amber line tracks the louder peaks and decays between pulses. No microphone is needed.',
  duration: 3,
  start: 0.65,
  controls: [
    ['Decay (/s)', 1, 16, 4, 0.5],
    ['Pulse rate (Hz)', 1, 5, 2],
  ],
  drag: ([, hz], { x }) => [x / 35, hz],
  draw: ([rate, hz], t) => {
    let peak = 0
    const envelope = series(151, (i) => {
      const rms = Math.sqrt(
        series(32, (j) => {
          const s = (i + j / 32) / 50
          return (
            (Math.sin(s * 2 * Math.PI * 100) *
              Math.exp((-10 * ((s * hz) % 1)) / hz)) **
            2
          )
        }).reduce((a, b) => a + b) / 32,
      )
      peak = Math.max(peak * Math.exp(-rate / 50), rms)
      return { rms, peak }
    })
    const sample = envelope[Math.floor(t * 50)]
    return {
      scene: (
        <>
          {envelope.map(({ rms }, i) => (
            <line
              key={i}
              x1={20 + i * 3.46}
              x2={20 + i * 3.46}
              y1="265"
              y2={265 - rms * 340}
              stroke={mint}
              strokeWidth="2"
            />
          ))}
          {trace(
            envelope.map(({ peak: level }, i) => [
              20 + i * 3.46,
              265 - level * 340,
            ]),
            gold,
          )}
          {line(20 + 173 * t, 20, 20 + 173 * t, 272, violet, 4)}
        </>
      ),
      stats: {
        RMS: sample.rms.toFixed(3),
        Meter: sample.peak.toFixed(3),
        Time: t.toFixed(2) + ' s',
      },
    }
  },
})

export const Tracker = lab({
  title: 'When do two objects become one detection?',
  hint: 'Pick a colored cell in a synthetic camera frame. Increase RGB tolerance until the crosshair falls between the objects. The crosshair is the mean of all matching pixels.',
  duration: 4,
  start: 0.4,
  controls: [
    ['Tolerance', 0, 220, 38],
    ['Sample X', 0, 27, 9],
    ['Sample Y', 0, 14, 7],
  ],
  drag: ([tol], { x, y }) => [tol, Math.floor(x / 20), Math.floor(y / 20)],
  draw: ([tol, u, v], t) => {
    const pixels = series(420, (i) => {
      const x = i % 28,
        y = Math.floor(i / 28)
      const rgb =
        Math.hypot(x - 8 - 3 * Math.sin((t * Math.PI) / 2), y - 7) < 4
          ? [35, 195, 169]
          : Math.hypot(x - 20, y - 7) < 3
            ? [40, 133, 202]
            : [18, 38, 61]
      return { x, y, rgb }
    })
    const sample = pixels[v * 28 + u].rgb
    let count = 0,
      x = 0,
      y = 0
    const cells = pixels.map((p, i) => {
      const match = Math.hypot(...sample.map((n, j) => n - p.rgb[j])) <= tol
      if (match) {
        count++
        x += p.x
        y += p.y
      }
      return (
        <rect
          key={i}
          x={p.x * 20}
          y={p.y * 20}
          width="19"
          height="19"
          fill={'rgb(' + p.rgb.join(',') + ')'}
          opacity={match ? 1 : 0.4}
        />
      )
    })
    x /= count
    y /= count
    return {
      scene: (
        <>
          {cells}
          {line(10 + 20 * x, 0, 10 + 20 * x, 300, gold)}
          {line(0, 10 + 20 * y, 560, 10 + 20 * y, gold)}
          {grip(u * 20 + 10, v * 20 + 10, blue)}
        </>
      ),
      stats: { Matches: count, 'Mean X': x.toFixed(1), 'Mean Y': y.toFixed(1) },
    }
  },
})
