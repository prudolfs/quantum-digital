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
  label,
  rad,
  clamp,
} from '../stage'

export const Parent = lab({
  title: 'Which coordinates stay fixed when the parent moves?',
  hint: 'Drag the container, then move its child with the local controls. The dashed lines project onto the world axes. The teal arrow starts at the parent.',
  controls: [
    ['Parent X', 90, 470, 220],
    ['Parent Y', 76, 224, 140],
    ['Local X', -65, 65, 56],
    ['Local Y', -50, 50, -32],
  ],
  drag: ([, , a, b], { x, y }) => [x, y, a, b],
  draw: ([x, y, a, b]) => ({
    scene: (
      <>
        {line(0, y + b, x + a, y + b, muted, 2, true)}
        {line(x + a, 0, x + a, y + b, muted, 2, true)}
        <rect
          x={x - 84}
          y={y - 68}
          width="168"
          height="136"
          rx="14"
          fill={blue}
          fillOpacity=".08"
          stroke={blue}
          strokeWidth="2"
        />
        {arrow(x, y, a, b)}
        {grip(x, y)}
        {dot(x + a, y + b, 10)}
        {label(x + a, 20, String(x + a))}
        {label(30, y + b, String(y + b))}
      </>
    ),
    stats: {
      Parent: x + ', ' + y,
      Local: a + ', ' + b,
      World: x + a + ', ' + (y + b),
    },
  }),
})

export const Heading = lab({
  title: 'Which way is −90° on a screen?',
  hint: 'Drag the target through all four quadrants. The horizontal and vertical legs are the two inputs to atan2. Positive Y points down.',
  controls: [
    ['Target X', -245, 245, 143],
    ['Target Y', -128, 128, -94],
  ],
  drag: (_, { x, y }) => [x - 280, y - 150],
  draw: ([x, y]) => {
    const angle = Math.atan2(y, x)
    return {
      scene: (
        <g transform="translate(280 150)">
          <circle r="112" stroke={muted} strokeDasharray="3 7" fill="none" />
          {line(-260, 0, 260, 0)}
          {line(0, -138, 0, 138)}
          {line(0, 0, x, 0, blue, 4)}
          {line(x, 0, x, y, violet, 4, true)}
          {trace(
            series(51, (i) => [
              50 * Math.cos((angle * i) / 50),
              50 * Math.sin((angle * i) / 50),
            ]),
            gold,
          )}
          {arrow(0, 0, x, y)}
          {dot(0, 0)}
          {grip(x, y)}
        </g>
      ),
      stats: {
        Heading: x || y ? Math.round(angle / rad) + '°' : '—',
        Radians: x || y ? angle.toFixed(2) : '—',
        Distance: Math.hypot(x, y).toFixed(1) + ' px',
      },
    }
  },
})

export const Wave = lab({
  title: 'Can you change the rhythm without changing the height?',
  hint: 'Compare a moving point on the ellipse with its vertical history. Drag across the scene to change frequency. The amber line marks the current height.',
  duration: 4,
  start: 0.4,
  controls: [
    ['Frequency (Hz)', 0.25, 2, 0.75, 0.05],
    ['Amplitude (px)', 20, 120, 86],
  ],
  drag: ([, a], { x }) => [x / 280, a],
  draw: ([f, a], t) => {
    const phase = t * f * 2 * Math.PI,
      y = 150 + a * Math.sin(phase),
      x = 115 + 91 * Math.cos(phase)
    return {
      scene: (
        <>
          <ellipse
            cx="115"
            cy="150"
            rx="91"
            ry={a}
            fill="none"
            stroke={violet}
            strokeWidth="3"
          />
          {line(115, 150, x, y, mint, 4)}
          {line(x, y, 234, y, gold, 2, true)}
          {trace(
            series(300, (i) => [
              234 + i,
              150 + a * Math.sin(phase - (i / 150) * f * 2 * Math.PI),
            ]),
          )}
          {dot(x, y, 11, gold)}
          {dot(234, y)}
        </>
      ),
      stats: {
        Phase: (Math.round(t * f * 360) % 360) + '°',
        X: Math.round(x - 115) + ' px',
        Y: Math.round(y - 150) + ' px',
      },
    }
  },
})

export const Paint = lab({
  title: 'Can the color change before the curve peaks?',
  hint: 'Drag the quadratic control point. Slide the amber stop along the gradient and compare its location with the midpoint of the stroke.',
  controls: [
    ['Control X', 30, 530, 190],
    ['Control Y', 20, 240, 32],
    ['Amber stop (%)', 1, 99, 65],
  ],
  drag: ([a, b, stop], { x, y, start }) =>
    start[1] > 259 ? [a, b, (x - 40) / 4.8] : [x, y, stop],
  draw: ([x, y, s], _, id) => ({
    scene: (
      <>
        <defs>
          <linearGradient
            id={id}
            gradientUnits="userSpaceOnUse"
            x1="40"
            x2="520"
          >
            <stop stopColor={mint} />
            <stop offset={s / 100} stopColor={gold} />
            <stop offset="1" stopColor={violet} />
          </linearGradient>
        </defs>
        {trace(
          [
            [40, 230],
            [x, y],
            [520, 130],
          ],
          muted,
          2,
        )}
        <path
          d={`M40 230Q${x} ${y} 520 130`}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="21"
          strokeLinecap="round"
        />
        {grip(x, y)}
        {dot(140 + x * 0.5, 90 + y * 0.5, 7, blue)}
        <rect
          x="40"
          y="270"
          width="480"
          height="9"
          rx="4"
          fill={`url(#${id})`}
        />
        {grip(40 + s * 4.8, 274)}
      </>
    ),
    stats: {
      'Control X': x,
      'Control Y': y,
      'Midpoint X': (140 + x * 0.5).toFixed(1),
    },
  }),
})

export const Edges = lab({
  title: 'Where does the ball go at the right edge?',
  hint: 'Switch the edge rule at the same instant. Bounce reflects the center one radius early. Wrap waits until the whole ball leaves.',
  duration: 4,
  start: 2.6,
  choices: ['Bounce', 'Wrap', 'Clamp'],
  controls: [
    ['Speed (px/s)', 100, 360, 220],
    ['Radius (px)', 8, 48, 26],
  ],
  draw: ([speed, r, mode], t) => {
    const span = 560 - 2 * r,
      d = t * speed,
      forward = Math.floor(d / span) % 2 === 0
    const x =
      mode === 0
        ? r + (forward ? d % span : span - (d % span))
        : mode === 1
          ? ((2 * r + d) % (560 + 2 * r)) - r
          : Math.min(560 - r, r + d)
    const v =
      mode === 0 && !forward ? -speed : mode === 2 && d >= span ? 0 : speed
    return {
      scene: (
        <>
          {[r, 560 - r].map((a) => (
            <path
              key={a}
              d={`M${a} 22V278`}
              stroke={muted}
              strokeDasharray="6 6"
            />
          ))}
          {line(0, 150, 560, 150)}
          {dot(x, 150, r)}
          {arrow(x, 150, v * 0.32, 0, gold)}
          {label(280, 50, x < 0 || x > 560 ? 'Outside' : 'Inside')}
        </>
      ),
      stats: {
        Center: Math.round(x) + ' px',
        Velocity: v + ' px/s',
        Time: t.toFixed(2) + ' s',
      },
    }
  },
})

export const DragRace = lab({
  title: 'Which ball actually stops?',
  hint: 'Start both at 150 px/s. Teal loses a fixed amount of speed each second. Violet loses a fraction of its remaining speed.',
  duration: 5,
  start: 2,
  controls: [
    ['Friction (px/s²)', 25, 100, 50],
    ['Drag rate (/s)', 0.25, 2, 0.6, 0.05],
  ],
  draw: ([a, k], t) => {
    const stop = Math.min(t, 150 / a),
      x = 150 * stop - (a * stop ** 2) / 2,
      y = (150 * (1 - Math.exp(-k * t))) / k
    return {
      scene: (
        <>
          {[x, y].map((d, i) => (
            <g key={i} transform={`translate(40 ${90 + 120 * i})`}>
              {line(0, 0, 480, 0)}
              {line(0, 0, d, 0, i ? violet : mint, 6)}
              {dot(d, 0, 16, i ? violet : mint)}
              {label(50, -38, i ? 'Drag' : 'Friction')}
            </g>
          ))}
        </>
      ),
      stats: {
        Friction: Math.round(x) + ' px',
        Drag: Math.round(y) + ' px',
        'Drag speed': (150 * Math.exp(-k * t)).toFixed(1) + ' px/s',
      },
    }
  },
})

export const Throw = lab({
  title: 'How much of your gesture becomes a throw?',
  hint: 'Grab the ball off center and flick it. Try stopping just before release. Switch the sample window and press Play to compare the same gesture, or set velocity directly.',
  duration: 2,
  launch: true,
  changeChoice: (v, i) =>
    v.length === 9 ? [v[5 + i * 2], v[6 + i * 2], ...v.slice(2)] : v,
  controls: [
    ['Throw X (px/s)', -600, 600, 210],
    ['Throw Y (px/s)', -600, 600, -100],
  ],
  choices: ['50 ms', '150 ms'],
  initial: [140, 190, 210, -100, 210, -100],
  drag: (v, { phase, x, y, start, initial, samples }, time) => {
    const [sx, sy] = start
    if (phase === 'down') {
      const bx = bounce(initial[3] + initial[0] * time, 560),
        by = bounce(initial[4] + initial[1] * time, 300)
      if (Math.hypot(sx - bx, sy - by) > 32) return
      return [0, 0, v[2], bx, by, bx - sx, by - sy]
    }
    if (v.length !== 7) return
    const [, , , , , dx, dy] = v
    const estimate = (ms: number) => {
      const now = samples.at(-1)![2]
      const [u, w, startTime] = samples.find((p) => p[2] >= now - ms)!
      const dt = Math.max(0.016, (now - startTime) / 1000)
      return [(x - u) / dt, (y - w) / dt]
    }
    const short = estimate(50),
      long = estimate(150)
    return [
      ...(v[2] ? long : short),
      v[2],
      clamp(x + dx, 26, 534),
      clamp(y + dy, 26, 274),
      ...(phase === 'up' ? [...short, ...long] : [dx, dy]),
    ]
  },
  draw: ([vx, vy, , x, y], t) => {
    const pos = (s: number): [number, number] => [
      bounce(x + vx * s, 560),
      bounce(y + vy * s, 300),
    ]
    return {
      scene: (
        <>
          {trace(
            series(101, (i) => pos(i / 50)),
            violet,
            2,
          )}
          {arrow(x, y, vx * 0.22, vy * 0.22, gold)}
          {dot(...pos(t), 26)}
          {grip(...pos(t))}
        </>
      ),
      stats: {
        Speed: Math.round(Math.hypot(vx, vy)) + ' px/s',
        X: Math.round(pos(t)[0]) + ' px',
        Y: Math.round(pos(t)[1]) + ' px',
      },
    }
  },
})
function bounce(x: number, width: number) {
  const span = width - 52
  return (
    26 +
    span -
    Math.abs(((((x - 26) % (span * 2)) + span * 2) % (span * 2)) - span)
  )
}
