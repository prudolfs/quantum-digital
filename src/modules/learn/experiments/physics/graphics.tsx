import {
  lab,
  mint,
  gold,
  violet,
  muted,
  series,
  dot,
  trace,
  grip,
  line,
  rad,
  type Point,
} from '../stage'

export const Matrix = lab({
  title: 'Do rotation and scaling commute?',
  hint: 'Drag the amber pivot. Stretch only X and change the order. The dashed rectangle is the original grid. The teal dot is the transformed center.',
  controls: [
    ['Rotation (°)', -90, 90, 35],
    ['Scale X', 0.5, 1.8, 1.4, 0.05],
    ['Pivot X', 226, 334, 257],
    ['Pivot Y', 114, 186, 143],
  ],
  choices: ['Scale first', 'Rotate first'],
  drag: ([a, s, , , m], { x, y }) => [a, s, x, y, m],
  draw: ([a, s, x, y, m]) => {
    const c = Math.cos(a * rad),
      d = Math.sin(a * rad)
    function point(u: number, w: number): Point {
      const dx = (u + 280 - x) * (m ? 1 : s),
        dy = w + 150 - y
      return [x + (dx * c - dy * d) * (m ? s : 1), y + dx * d + dy * c]
    }
    const center = point(0, 0)
    return {
      scene: (
        <>
          <rect
            x="226"
            y="114"
            width="108"
            height="72"
            stroke={muted}
            fill="none"
            strokeDasharray="5 6"
          />
          {series(7, (i) => (
            <g key={i}>
              {trace(
                [point(i * 18 - 54, -36), point(i * 18 - 54, 36)],
                mint,
                2,
              )}
            </g>
          ))}
          {series(5, (i) => (
            <g key={i}>
              {trace(
                [point(-54, i * 18 - 36), point(54, i * 18 - 36)],
                violet,
                2,
              )}
            </g>
          ))}
          {dot(...center)}
          {grip(x, y)}
        </>
      ),
      stats: {
        'Center X': Math.round(center[0]),
        'Center Y': Math.round(center[1]),
        'Area ratio': s.toFixed(2) + '×',
      },
    }
  },
})

function samples() {
  let seed = 5
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  return series(600, () => [rand(), rand() * 2 * Math.PI])
}
const draws = samples()
export const Distribution = lab({
  title: 'Why does a random radius crowd the center?',
  hint: 'Use the same random numbers with and without a square root. Bars count samples in eight rings of equal width, from the center outward.',
  controls: [['Samples', 40, 600, 240, 10]],
  choices: ['Radius = u', 'Radius = √u'],
  draw: ([n, m]) => {
    const counts = Array<number>(8).fill(0)
    const points = draws.slice(0, n).map(([u, a], i) => {
      const r = m ? Math.sqrt(u) : u
      counts[Math.floor(r * 8)]++
      return (
        <circle
          key={i}
          cx={144 + 122 * r * Math.cos(a)}
          cy={150 + 122 * r * Math.sin(a)}
          r="3"
          fill={r < 0.5 ? gold : mint}
        />
      )
    })
    return {
      scene: (
        <>
          {[61, 122].map((r) => (
            <circle
              key={r}
              cx="144"
              cy="150"
              r={r}
              fill="none"
              stroke={muted}
            />
          ))}
          {points}
          {counts.map((v, i) => {
            const h = (200 * v) / Math.max(...counts)
            return (
              <rect
                key={i}
                x={300 + i * 30}
                y={252 - h}
                width="24"
                height={h}
                rx="3"
                fill={i < 4 ? gold : mint}
              />
            )
          })}
          {line(295, 255, 540, 255)}
        </>
      ),
      stats: {
        Samples: n,
        'Inner half':
          Math.round((counts.slice(0, 4).reduce((a, b) => a + b) / n) * 100) +
          '%',
        'Outer ring': counts[7],
      },
    }
  },
})

export const Clock = lab({
  title: 'How many physics steps fit in a slow frame?',
  hint: 'Inject one delay into a 60 Hz simulation. Teal blocks are complete updates, amber is leftover time and violet marks time discarded by the six-step cap.',
  controls: [
    ['Frame (ms)', 1, 200, 74],
    ['Carry (ms)', 0, 16, 5],
  ],
  drag: ([, c], { x }) => [(x - 20) / 2.4, c],
  draw: ([ms, carry]) => {
    const total = ms + carry,
      dt = 1000 / 60,
      used = Math.min(100, total),
      steps = Math.floor(used / dt + 1e-8)
    return {
      scene: (
        <>
          {series(13, (i) => (
            <g key={i}>
              <rect
                x={20 + i * 40}
                y="98"
                width="37"
                height="94"
                fill={muted}
                opacity=".13"
              />
              <rect
                x={20 + i * 40}
                y="98"
                width={37 * Math.max(0, Math.min(1, total / dt - i))}
                height="94"
                fill={i >= 6 ? violet : i < steps ? mint : gold}
              />
            </g>
          ))}
          {grip(20 + total * 2.4, 78)}
          {line(260, 62, 260, 226, violet, 3, true)}
        </>
      ),
      stats: {
        Steps: steps,
        Carry: Math.max(0, used - steps * dt).toFixed(1) + ' ms',
        Discarded: Math.max(0, total - used) + ' ms',
      },
    }
  },
})
