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
  clamp,
  rad,
  type Point,
} from '../stage'
export const Curve = lab({
  title: 'Where does the curve go halfway through the command?',
  hint: 'Drag the control point and scrub the parameter. The blue segment joins two interpolated points. Its moving dot traces the quadratic curve.',
  controls: [
    ['Control X', 22, 538, 180],
    ['Control Y', 24, 240, 40],
    ['Parameter (%)', 0, 100, 50],
  ],
  drag: ([, , t], { x, y }) => [x, y, t],
  draw: ([x, y, p]) => {
    const t = p / 100,
      u = 1 - t,
      a = 52 * u + x * t,
      b = 240 * u + y * t,
      c = x * u + 508 * t,
      d = y * u + 190 * t
    return {
      scene: (
        <>
          {trace(
            [
              [52, 240],
              [x, y],
              [508, 190],
            ],
            muted,
            2,
          )}
          <path
            d={`M52 240Q${x} ${y} 508 190`}
            fill="none"
            stroke={mint}
            strokeWidth="6"
          />
          {line(a, b, c, d, blue, 3)}
          {dot(a, b, 6, blue)}
          {dot(c, d, 6, blue)}
          {grip(x, y)}
          {dot(a * u + c * t, b * u + d * t, 11, gold)}
          {label(280, 274, `M52 240 Q${x} ${y} 508 190`)}
        </>
      ),
      stats: {
        Parameter: t.toFixed(2),
        X: (a * u + c * t).toFixed(1),
        Y: (b * u + d * t).toFixed(1),
      },
    }
  },
})
export const Texture = lab({
  title: 'Can the same texel move without changing its UV?',
  hint: 'Drag the upper vertex. The triangle maps the lower-left half of a checker texture. Slide U and V to pick a sample. The grid stretches while texture coordinates stay fixed.',
  controls: [
    ['Vertex X', 60, 500, 219],
    ['Vertex Y', 24, 200, 34],
    ['U (%)', 0, 50, 25],
    ['V (%)', 50, 100, 75],
  ],
  drag: ([, , u, v], { x, y }) => [x, y, u, v],
  draw: ([x, y, u, v], _, id) => {
    const sx = x + ((54 - x) * v) / 100 + (452 * u) / 100,
      sy = y + ((268 - y) * v) / 100
    return {
      scene: (
        <>
          <defs>
            <pattern
              id={id}
              width=".25"
              height=".25"
              patternUnits="userSpaceOnUse"
            >
              <rect width=".25" height=".25" fill={blue} />
              <path
                d="M0 0H.125V.125H0Z M.125 .125H.25V.25H.125Z"
                fill={violet}
              />
            </pattern>
          </defs>
          <path
            d="M0 0V1H1Z"
            transform={`matrix(452 0 ${54 - x} ${268 - y} ${x} ${y})`}
            fill={`url(#${id})`}
          />
          {trace(
            [
              [x, y],
              [54, 268],
              [506, 268],
              [x, y],
            ],
            mint,
          )}
          {line(54, 268, sx, sy, gold, 2, true)}
          {grip(x, y)}
          {dot(sx, sy, 10, gold)}
        </>
      ),
      stats: { UV: u + '%, ' + v + '%', X: Math.round(sx), Y: Math.round(sy) },
    }
  },
})

const value = (i: number) => (i < 4 ? 32 : 224)
export const Kernel = lab({
  title: 'How does one pixel borrow from its neighbors?',
  hint: 'Drag across the vertical edge. Adjust the center weight of a normalized 3 × 3 kernel. Each neighbor has weight one. Compare the selected input with the filtered output.',
  controls: [
    ['Sample column', 1, 7, 4],
    ['Center weight', 0, 24, 1],
  ],
  drag: ([, w], { x }) => [Math.floor((x - (x > 280 ? 289 : 20)) / 28), w],
  draw: ([col, w]) => {
    const output = (i: number) =>
      (3 * value(i - 1) + (2 + w) * value(i) + 3 * value(i + 1)) / (8 + w)
    return {
      scene: (
        <>
          {[value, output].map((fn, k) => (
            <g key={k} transform={`translate(${20 + 269 * k} 42)`}>
              {series(63, (i) => {
                const c = fn(i % 9)
                return (
                  <rect
                    key={i}
                    x={(i % 9) * 28}
                    y={Math.floor(i / 9) * 28}
                    width="27"
                    height="27"
                    fill={`rgb(${c},${c},${c})`}
                  />
                )
              })}
              <rect
                x={col * 28 - (k ? 0 : 28)}
                y={k ? 84 : 56}
                width={k ? 28 : 84}
                height={k ? 28 : 84}
                stroke={blue}
                strokeWidth="5"
                fill="none"
              />
              {label(124, 224, k ? 'Filtered' : 'Source')}
            </g>
          ))}
        </>
      ),
      stats: {
        Input: value(col),
        Divisor: w + 8,
        Output: output(col).toFixed(1),
      },
    }
  },
})

export const Twirl = lab({
  title: 'Where does the warp disappear?',
  hint: 'Drag the center over the striped texture. The twist falls to zero at the dashed radius. Change its sign to reverse the swirl.',
  controls: [
    ['Center X', 24, 536, 280],
    ['Center Y', 24, 276, 150],
    ['Radius', 35, 220, 139],
    ['Twist (°)', -360, 360, 240],
  ],
  drag: ([, , r, a], { x, y }) => [x, y, r, a],
  draw: ([x, y, r, a]) => {
    function warp(dx: number, dy: number): Point {
      const turn = a * rad * Math.max(0, 1 - Math.hypot(dx, dy) / r) ** 2
      return [
        x + dx * Math.cos(turn) - dy * Math.sin(turn),
        y + dx * Math.sin(turn) + dy * Math.cos(turn),
      ]
    }
    return {
      scene: (
        <>
          {series(35, (i) => (
            <g key={i}>
              {trace(
                series(141, (n) => warp(i * 16 + 8 - x, n * 3 - 60 - y)),
                i % 2 ? mint : violet,
                8,
              )}
            </g>
          ))}
          <circle
            cx={x}
            cy={y}
            r={r}
            fill="none"
            stroke={gold}
            strokeDasharray="5 5"
          />
          {grip(x, y)}
        </>
      ),
      stats: { Center: a + '°', Halfway: a / 4 + '°', Edge: '0°' },
    }
  },
})

const ease = (s: number) => s * s * (3 - 2 * s)
export const Tween = lab({
  title: 'Can two dots meet at the same position with different speeds?',
  hint: 'Compare linear movement with smoothstep over two seconds. The sloped lines show distance over time. Drag across the chart to change the second track’s start, then play in either direction.',
  controls: [['Track delay (s)', 0, 1, 0, 0.05]],
  duration: 3,
  start: 1,
  choices: ['Forward', 'Reverse'],
  drag: ([, m], { x }) => [(x - 40) / 160, m],
  draw: ([delay, m], t) => {
    const time = m ? 3 - t : t,
      p = clamp(time / 2, 0, 1),
      q = clamp((time - delay) / 2, 0, 1)
    return {
      scene: (
        <>
          {[p, ease(q)].map((s, i) => (
            <g key={i}>
              {line(40, 42 + i * 52, 520, 42 + i * 52)}
              {dot(40 + s * 480, 42 + i * 52, 14, i ? mint : violet)}
            </g>
          ))}
          {trace(
            [
              [40, 268],
              [360, 144],
              [520, 144],
            ],
            violet,
          )}
          {trace(
            series(121, (i) => [
              40 + i * 4,
              268 - 124 * ease(clamp((i / 40 - delay) / 2, 0, 1)),
            ]),
          )}
          {line(40 + time * 160, 129, 40 + time * 160, 278, gold, 2, true)}
          {grip(40 + delay * 160, 268)}
        </>
      ),
      stats: {
        Time: time.toFixed(2) + ' s',
        Linear: (p === 1 ? 0 : 240) + ' px/s',
        Smooth: Math.round(1440 * q * (1 - q)) + ' px/s',
      },
    }
  },
})
