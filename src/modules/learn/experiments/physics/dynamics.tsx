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
  rad,
  clamp,
  type Point,
} from '../stage'

export const Spring = lab({
  title: 'Which response can pass its target?',
  hint: 'Drag the target and replay. The teal dot eases toward it. The violet dot rides a spring. Lower damping to reveal the overshoot.',
  duration: 4,
  start: 0.52,
  controls: [
    ['Target X', 120, 385, 365],
    ['Damping (/s)', 4, 20, 5],
  ],
  drag: ([, d], { x }) => [x, d],
  draw: ([goal, d], t) => {
    let x = 40,
      v = 0
    const samples = series(481, (i) => {
      const current = x
      v += ((goal - x) * 64 - v * d) / 120
      x += v / 120
      return [current, goal + (40 - goal) * Math.exp((-5 * i) / 120)]
    })
    const [spring, ease] = samples[Math.round(t * 120)]
    return {
      scene: (
        <>
          {line(goal, 24, goal, 276, gold, 2, true)}
          {grip(goal, 150)}
          {[mint, violet].map((c, i) => (
            <g key={c}>
              {line(35, 85 + i * 130, 530, 85 + i * 130)}
              {trace(
                samples
                  .slice(0, Math.round(t * 120) + 1)
                  .map(([a, b], n) => [
                    i ? a : b,
                    85 + i * 130 - (45 * (t - n / 120)) / 4,
                  ]),
                c,
              )}
              {dot(i ? spring : ease, 85 + i * 130, 17, c)}
            </g>
          ))}
        </>
      ),
      stats: {
        Easing: Math.round(ease) + ' px',
        Spring: Math.round(spring) + ' px',
        Overshoot:
          Math.round(Math.max(...samples.map((s) => s[0])) - goal) + ' px',
      },
    }
  },
})

export const Circles = lab({
  title: 'Can both boxes overlap while the circles miss?',
  hint: 'Drag the amber center toward a corner of the teal box. The two outlines test the broad phase. Compare center distance with the sum of radii.',
  controls: [
    ['Center X', 60, 500, 329],
    ['Center Y', 60, 240, 219],
    ['Radius', 20, 58, 50],
  ],
  drag: ([, , r], { x, y }) => [x, y, r],
  draw: ([x, y, r]) => {
    const d = Math.hypot(x - 220, y - 114),
      sum = r + 68,
      box = Math.max(Math.abs(x - 220), Math.abs(y - 114)) <= sum
    return {
      scene: (
        <>
          {[
            [220, 114, 68],
            [x, y, r],
          ].map(([u, w, a], i) => (
            <g key={i} stroke={i ? gold : mint} strokeWidth="3">
              <rect
                x={u - a}
                y={w - a}
                width={2 * a}
                height={2 * a}
                fill="none"
                strokeDasharray="5 6"
              />
              <circle
                cx={u}
                cy={w}
                r={a}
                fill={i ? gold : mint}
                fillOpacity={d <= sum ? 0.44 : 0.12}
              />
            </g>
          ))}
          {line(220, 114, x, y)}
          {grip(x, y)}
        </>
      ),
      stats: {
        Boxes: box ? 'Overlap' : 'Miss',
        Circles: d <= sum ? 'Hit' : 'Miss',
        Distance: d.toFixed(1) + ' px',
      },
    }
  },
})

export const Ramp = lab({
  title: 'Does the falling ball hit the finite ramp?',
  hint: 'Drag the release point sideways. Rotate the ramp, then step through contact. The dashed axes rotate with the surface. The ball passes beyond its ends.',
  duration: 1.6,
  start: 0.65,
  controls: [
    ['Ramp (°)', -28, 28, 18],
    ['Drop X', 55, 505, 224],
  ],
  drag: ([a], { x }) => [a, x],
  draw: ([angle, x], t) => {
    const a = angle * rad,
      c = Math.cos(a),
      s = Math.sin(a)
    let u = x,
      y = 24,
      vx = 0,
      vy = 0,
      hit = false
    const path = series(Math.round(t * 240) + 1, (i) => {
      if (i) {
        vy += 360 / 240
        u += vx / 240
        y += vy / 240
        const localX = (u - 280) * c + (y - 171) * s,
          localY = (y - 171) * c - (u - 280) * s,
          vn = vy * c - vx * s
        if (!hit && Math.abs(localX) <= 181 && localY >= -14 && vn > 0) {
          u += s * (localY + 14)
          y -= c * (localY + 14)
          vx += 1.84 * vn * s
          vy -= 1.84 * vn * c
          hit = true
        }
      }
      return [u, y] as Point
    })
    return {
      scene: (
        <>
          <g transform={`translate(280 171) rotate(${angle})`}>
            {line(-270, 0, 270, 0, muted, 2, true)}
            {line(0, -150, 0, 120, muted, 2, true)}
            {line(-181, 0, 181, 0, mint, 7)}
            {dot(0, 0)}
          </g>
          {trace(path, violet)}
          {grip(x, 24)}
          {dot(u, y, 14, gold)}
        </>
      ),
      stats: {
        'Local X': Math.round((u - 280) * c + (y - 171) * s) + ' px',
        'Local Y': Math.round((y - 171) * c - (u - 280) * s) + ' px',
        Contact: hit ? 'Hit' : y > 280 ? 'Miss' : 'Falling',
      },
    }
  },
})

export function impact(offset: number, mass: number, e: number) {
  const ny = offset / 64,
    nx = Math.sqrt(1 - ny * ny)
  const impulse = ((1 + e) * 130 * nx) / (1 + 1 / mass)
  const ax = 130 - impulse * nx,
    ay = -impulse * ny,
    bx = (impulse * nx) / mass,
    by = (impulse * ny) / mass
  return {
    ax,
    ay,
    bx,
    by,
    nx,
    ny,
    energy: (ax ** 2 + ay ** 2 + mass * (bx ** 2 + by ** 2)) / 2,
  }
}

export const Billiards = lab({
  title: 'Where does the incoming momentum go?',
  hint: 'Drag vertically to offset the shot. At impact the dashed normal joins the centers. Blue and violet split the incoming velocity into normal and tangent parts. Change the second mass or reduce restitution. Initial momentum is 130 kg·px/s and energy is 8450 kg·px²/s².',
  controls: [
    ['Offset (px)', -60, 60, 28],
    ['Mass B (kg)', 0.5, 4, 1, 0.1],
    ['Restitution', 0, 1, 1, 0.05],
  ],
  duration: 2,
  start: 1,
  drag: ([, m, e], { y }) => [150 - y, m, e],
  draw: ([o, m, e], t) => {
    const { ax, ay, bx, by, nx, ny, energy } = impact(o, m, e)
    const dt = Math.max(0, t - 1),
      x = 280 - 64 * nx,
      y = 150 - o
    const normal = 130 * nx,
      tangent = -130 * ny
    return {
      scene: (
        <>
          {line(x - 150, y, x, y, muted, 2, true)}
          {line(
            280 - nx * 180,
            150 - ny * 180,
            280 + nx * 168,
            150 + ny * 168,
            blue,
            3,
            true,
          )}
          {line(
            x - ny * 130,
            y + nx * 130,
            x + ny * 130,
            y - nx * 130,
            violet,
            3,
            true,
          )}
          {line(x, y, x + normal * nx, y + normal * ny, blue, 5)}
          {line(
            x + normal * nx,
            y + normal * ny,
            x + normal * nx - tangent * ny,
            y + normal * ny + tangent * nx,
            violet,
            5,
          )}
          {dot(x + 130 * Math.min(t - 1, 0) + ax * dt, y + ay * dt, 32, mint)}
          {dot(280 + bx * dt, 150 + by * dt, 32, gold)}
          {arrow(x, y, ax * 0.8, ay * 0.8, muted)}
          {arrow(280, 150, bx * 0.8, by * 0.8, muted)}
        </>
      ),
      stats: {
        'Total p': Math.round(ax + m * bx),
        'Energy out': Math.round(energy),
        Lost: Math.round((1 - energy / 8450) * 100) + '%',
      },
    }
  },
})

export const Orbit = lab({
  title: 'How fast is fast enough to escape?',
  hint: 'Launch tangentially from 90 px. The dashed circle marks the initial radius. Compare the projected orbit with the escape speed of 127.3 px/s. Drag vertically to set speed. The trace stops at the central body.',
  duration: 8,
  start: 1,
  controls: [['Speed (px/s)', 25, 165, 90]],
  drag: (_, { y }) => [170 - y],
  draw: ([speed], t) => {
    let x = 90,
      y = 0,
      vx = 0,
      vy = -speed
    const path = series(961, (i) => {
      if (i && Math.hypot(x, y) > 18) {
        const f = 729000 / Math.hypot(x, y) ** 3 / 120
        vx -= x * f
        vy -= y * f
        x += vx / 120
        y += vy / 120
      }
      return [x, y] as Point
    })
    const current = path[Math.round(t * 120)],
      distance = Math.hypot(...current)
    const scale = Math.min(
      1,
      125 /
        Math.max(
          ...path
            .slice(0, Math.round(t * 120) + 1)
            .map((p) => Math.hypot(...p)),
        ),
    )
    return {
      scene: (
        <g transform={`translate(280 150) scale(${scale})`}>
          <circle r="90" fill="none" stroke={muted} strokeDasharray="5 5" />
          {trace(path, mint, 2 / scale)}
          {dot(0, 0, 16, gold)}
          {arrow(90, 0, 0, -speed * 0.64, violet)}
          {dot(...current, 9 / scale)}
        </g>
      ),
      stats: {
        Radius: Math.round(distance) + ' px',
        Energy: speed ** 2 / 2 - 8100 > 0 ? 'Unbound' : 'Bound',
        Zoom: scale.toFixed(2) + '×',
      },
    }
  },
})

function arm(base: Point, a: number, b: number, l: number, r: number): Point[] {
  const joint: Point = [base[0] + l * Math.cos(a), base[1] + l * Math.sin(a)]
  return [
    base,
    joint,
    [joint[0] + r * Math.cos(a + b), joint[1] + r * Math.sin(a + b)],
  ]
}
function bones(points: Point[], color: string) {
  return (
    <>
      {trace(points, color, 13)}
      {points.map(([x, y], i) => (
        <g key={i}>{dot(x, y, 11, i ? gold : blue)}</g>
      ))}
    </>
  )
}
export const Forward = lab({
  title: 'Which joint controls the tip?',
  hint: 'Rotate the shoulder and bend the elbow. The arc shows every tip position possible with this shoulder angle.',
  controls: [
    ['Shoulder (°)', -180, 180, -62],
    ['Elbow (°)', -180, 180, 92],
  ],
  drag: ([, b], { x, y }) => [Math.atan2(y - 150, x - 280) / rad, b],
  draw: ([a, b]) => {
    const p = arm([280, 150], a * rad, b * rad, 78, 58)
    return {
      scene: (
        <>
          <circle
            cx={p[1][0]}
            cy={p[1][1]}
            r="58"
            fill="none"
            stroke={muted}
            strokeDasharray="4 5"
          />
          {bones(p, mint)}
        </>
      ),
      stats: {
        'Tip X': Math.round(p[2][0]),
        'Tip Y': Math.round(p[2][1]),
        'Last angle': a + b + '°',
      },
    }
  },
})
function leg(s: number) {
  const a = Math.sin(s) * 0.54
  return arm(
    [280, 50],
    Math.PI / 2 + a - 0.2,
    0.24 + 0.75 * Math.max(0, Math.cos(s)),
    109,
    101,
  )
}
export const Walk = lab({
  title: 'Can you turn a hop into a walk?',
  hint: 'Scrub one stride. Shift the violet leg relative to the teal leg and compare their foot trails.',
  duration: 2,
  start: 0.3,
  controls: [['Phase offset (°)', 0, 360, 180]],
  draw: ([offset], t) => {
    const feet = [leg(t * Math.PI), leg(t * Math.PI + offset * rad)]
    return {
      scene: (
        <>
          {[mint, violet].map((c, i) => (
            <g key={i} opacity={i ? 0.78 : 1}>
              {trace(
                series(
                  81,
                  (n) => leg((n * Math.PI) / 40 + i * offset * rad)[2],
                ),
                c,
                2,
              )}
              {bones(feet[i], c)}
            </g>
          ))}
        </>
      ),
      stats: {
        Stride: Math.round(t * 50) + '%',
        Offset: offset + '°',
        Spread: Math.round(Math.abs(feet[0][2][0] - feet[1][2][0])) + ' px',
      },
    }
  },
})
export const Inverse = lab({
  title: 'Can two elbows reach the same target?',
  hint: 'Drag across either dashed circle to find the unreachable zones. Flip the bend to exchange the solid solution with its ghost.',
  controls: [
    ['Target X', 24, 536, 383],
    ['Target Y', 20, 280, 104],
  ],
  choices: ['Elbow A', 'Elbow B'],
  drag: ([, , flip], { x, y }) => [x, y, flip],
  draw: ([x, y, flip]) => {
    const d = Math.hypot(x - 280, y - 150),
      a = Math.atan2(y - 150, x - 280)
    const b =
      Math.acos(clamp((d * d - 82 ** 2 - 52 ** 2) / (2 * 82 * 52), -1, 1)) *
      (flip ? -1 : 1)
    const solve = (bend: number) =>
      arm(
        [280, 150],
        a - Math.atan2(52 * Math.sin(bend), 82 + 52 * Math.cos(bend)),
        bend,
        82,
        52,
      )
    return {
      scene: (
        <>
          {[30, 134].map((r) => (
            <circle
              key={r}
              cx="280"
              cy="150"
              r={r}
              stroke={muted}
              fill="none"
              strokeDasharray="4 6"
            />
          ))}
          {trace(solve(-b), violet, 5)}
          {bones(solve(b), mint)}
          {grip(x, y)}
        </>
      ),
      stats: {
        Distance: d.toFixed(1) + ' px',
        Elbow: Math.round(b / rad) + '°',
        Error: Math.abs(d - clamp(d, 30, 134)).toFixed(1) + ' px',
      },
    }
  },
})
