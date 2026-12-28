import { Vector3, Euler } from 'three'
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
  type Point,
} from '../stage'

export const Depth = lab({
  title: 'Does twice the depth mean half the radius?',
  hint: 'Drag right to move the sphere away. Compare its apparent radius with the dashed reference at depth 200. The lower rail shows camera distance.',
  controls: [
    ['Depth', 100, 600, 300],
    ['Focal length', 160, 360, 260],
  ],
  drag: ([, f], { x }) => [x + 70, f],
  draw: ([z, f], _, id) => ({
    scene: (
      <>
        <defs>
          <radialGradient id={id} cx=".35" cy=".28" r=".75">
            <stop stopColor="white" />
            <stop offset=".34" stopColor={mint} />
            <stop offset="1" stopColor={blue} />
          </radialGradient>
        </defs>
        <circle cx="280" cy="125" r={(30 * f) / z} fill={`url(#${id})`} />
        <circle
          cx="280"
          cy="125"
          r={(30 * f) / 200}
          stroke={gold}
          strokeDasharray="5 6"
          fill="none"
          strokeWidth="3"
        />
        {line(30, 264, 530, 264)}
        {grip(z - 70, 264)}
      </>
    ),
    stats: {
      Depth: z,
      Scale: (f / z).toFixed(2) + '×',
      Radius: ((30 * f) / z).toFixed(1) + ' px',
    },
  }),
})

const faces = [
  [0, 3, 2, 1],
  [4, 5, 6, 7],
  [0, 1, 5, 4],
  [3, 7, 6, 2],
  [0, 4, 7, 3],
  [1, 2, 6, 5],
]
const edges = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
]
const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
]
function cube(yaw: number, pitch: number, f: number) {
  const rotation = new Euler(pitch * rad, yaw * rad, 0, 'YXZ')
  const vertices = series(8, (i) =>
    new Vector3(...corners[i % 4], i < 4 ? -1 : 1)
      .applyEuler(rotation)
      .add(new Vector3(0, 0, 6)),
  )
  const project = (v: Vector3): Point => [
    280 + (f * v.x) / v.z,
    150 + (f * v.y) / v.z,
  ]
  const points = vertices.map(project)
  const sides = faces.map((indices, i) => {
    const vs = indices.map((k) => vertices[k])
    const center = vs
      .reduce((sum, p) => sum.add(p), new Vector3())
      .multiplyScalar(0.25)
    const normal = vs[1]
      .clone()
      .sub(vs[0])
      .cross(vs[2].clone().sub(vs[0]))
      .normalize()
    return {
      i,
      center,
      normal,
      polygon: indices.map((k) => points[k]).join(' '),
    }
  })
  return { sides, points, project }
}
const colors = [blue, violet, mint, gold, '#e679a3', '#478cdc']
function sorted(sides: ReturnType<typeof cube>['sides']) {
  // oxlint-disable-next-line unicorn/no-array-sort -- ES2022, fresh array
  return Array.from(sides).sort((a, b) => b.center.z - a.center.z)
}
const rotationControls: [string, number, number, number][] = [
  ['Yaw (°)', -180, 180, 35],
  ['Pitch (°)', -80, 80, -24],
]
export const Wire = lab({
  title: 'Which vertices share an edge?',
  hint: 'Drag to turn the cube. Pick an edge by number, then compare fixed face order with back-to-front sorting. The selected edge stays highlighted through the solid.',
  controls: [...rotationControls, ['Edge', 1, 12, 3]],
  choices: ['Wire', 'Fixed', 'Sorted'],
  drag: ([, , e, m], { x, y }) => [x * 0.7 - 196, y * 0.6 - 90, e, m],
  draw: ([a, b, e, m]) => {
    const { sides, points } = cube(a, b, 430)
    const [p, q] = edges[e - 1]
    return {
      scene: (
        <>
          {(m === 2 ? sorted(sides) : sides).map((s) => (
            <polygon
              key={s.i}
              points={s.polygon}
              fill={m ? colors[s.i] : 'none'}
              stroke={m ? 'var(--learn-technical)' : mint}
              strokeWidth="3"
            />
          ))}
          {trace([points[p], points[q]], gold, 7)}
          {dot(...points[p], 10, gold)}
          {dot(...points[q], 10, gold)}
        </>
      ),
      stats: { Edge: e, 'Vertex A': p, 'Vertex B': q },
    }
  },
})

export const Culling = lab({
  title: 'What disappears when winding reverses?',
  hint: 'Turn the cube. The amber arrow shows the front panel’s normal. Reverse just that panel and compare its facing test. A negative dot product with its camera-space position faces the camera.',
  controls: rotationControls,
  choices: ['Original', 'Reversed'],
  drag: ([, , m], { x, y }) => [x * 0.7 - 196, y * 0.6 - 90, m],
  draw: ([a, b, m]) => {
    const { sides, project } = cube(a, b, 406)
    const first = sides[0]
    if (m) first.normal.negate()
    const [x, y] = project(first.center),
      [u, v] = project(first.center.clone().addScaledVector(first.normal, 0.64))
    const visible = sorted(sides).filter((s) => s.normal.dot(s.center) < 0)
    const facing = first.normal.dot(first.center)
    return {
      scene: (
        <>
          {visible.map((s) => (
            <polygon
              key={s.i}
              points={s.polygon}
              fill={colors[s.i]}
              stroke="var(--learn-technical)"
              strokeWidth="3"
            />
          ))}
          <polygon
            points={first.polygon}
            fill="none"
            stroke={gold}
            strokeDasharray="5 6"
          />
          {arrow(x, y, u - x, v - y, gold)}
          {dot(x, y, 6, gold)}
        </>
      ),
      stats: {
        'N · P': facing.toFixed(2),
        Panel: facing < 0 ? 'Visible' : 'Culled',
        Faces: visible.length,
      },
    }
  },
})
export const Light = lab({
  title: 'Can the front panel go dark without turning away?',
  hint: 'Drag the light around a frozen cube. Teal shows the diffuse contribution above ambient. Compare the front panel’s dot product with its clamped brightness.',
  controls: [
    ['Light angle (°)', -180, 180, -50],
    ['Elevation (°)', -75, 75, -22],
  ],
  drag: ([, el], { x, y }) => [
    Math.atan2((x - 280) / 211, (150 - y) / 127) / rad,
    el,
  ],
  draw: ([a, b]) => {
    const { sides } = cube(32, -24, 355)
    const light = new Vector3(
      Math.sin(a * rad) * Math.cos(b * rad),
      Math.sin(b * rad),
      -Math.cos(a * rad) * Math.cos(b * rad),
    )
    const value = sides[0].normal.dot(light)
    return {
      scene: (
        <>
          <ellipse
            cx="280"
            cy="150"
            rx="211"
            ry="127"
            fill="none"
            stroke={muted}
            strokeDasharray="4 6"
          />
          {sorted(sides)
            .filter((s) => s.normal.dot(s.center) < 0)
            .map((s) => (
              <polygon
                key={s.i}
                points={s.polygon}
                fill={mint}
                fillOpacity={0.1 + 0.9 * Math.max(0, s.normal.dot(light))}
                stroke={s.i === 0 ? gold : mint}
                strokeWidth="2"
              />
            ))}
          {grip(280 + 211 * Math.sin(a * rad), 150 - 127 * Math.cos(a * rad))}
        </>
      ),
      stats: {
        'N · L': value.toFixed(2),
        Diffuse: Math.round(Math.max(0, value) * 100) + '%',
        Ambient: '10%',
      },
    }
  },
})

export const Camera = lab({
  title: 'Which surface is under the pointer?',
  hint: 'Pick a point on the projected cube. A ray intersects the near and far faces. Compare their depths as you change the yaw and focal length.',
  controls: [
    ['Yaw (°)', -180, 180, 36],
    ['Focal length', 210, 465, 410],
    ['Pick X', 110, 450, 295],
    ['Pick Y', 12, 288, 153],
  ],
  drag: ([a, f], { x, y }) => [a, f, x, y],
  draw: ([a, f, x, y]) => {
    const { sides } = cube(a, -24, f)
    const ray = new Vector3((x - 280) / f, (y - 150) / f, 1)
    const hits = sorted(sides)
      .flatMap((s) => {
        const t = s.normal.dot(s.center) / s.normal.dot(ray)
        const local = ray.clone().multiplyScalar(t).sub(s.center)
        if (
          !Number.isFinite(t) ||
          sides.some((face) => Math.abs(local.dot(face.normal)) > 1.00001)
        )
          return []
        return [{ t, i: s.i }]
      })
      // oxlint-disable-next-line unicorn/no-array-sort -- ES2022, fresh array
      .sort((u, v) => u.t - v.t)
    return {
      scene: (
        <>
          {sorted(sides).map((s) => (
            <polygon
              key={s.i}
              points={s.polygon}
              fill={colors[s.i]}
              fillOpacity={s.i === hits[0]?.i ? 0.82 : 0.25}
              stroke={mint}
              strokeWidth="2"
            />
          ))}
          {grip(x, y)}
        </>
      ),
      stats: {
        Face: hits[0]?.i ?? 'Miss',
        Near: hits[0]?.t.toFixed(2) ?? '—',
        Far: hits.at(-1)?.t.toFixed(2) ?? '—',
      },
    }
  },
})
