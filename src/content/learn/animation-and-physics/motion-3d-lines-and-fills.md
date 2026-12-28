## Vertices, edges, and faces

A point is one 3D position. Index a shared vertex array to define an edge with two points or a triangle with three. Keep mesh coordinates local to the object. Each frame, rotate and translate the local vertices into camera space, project them, then use Canvas paths for the lines and faces. A wireframe reveals how the geometry connects. Filled triangles make surfaces visible.

A cube has eight vertices and six quad faces. Split each quad into two triangles while preserving vertex order. A pyramid uses a footprint and apex. A cylinder has two rings of vertices joined by strips of triangles, with optional cap triangles. To extrude a letter, duplicate its 2D outline at another depth, join matching edges, and triangulate the caps, including any holes.

## Draw in depth order

Apply motion to the object’s transform. This preserves the local vertex coordinates and avoids accumulating rounding drift on the mesh. Transform and project each shared vertex once per frame. Sort filled triangles by average camera-space depth for a first approximation of visibility.

A triangle crossing the near plane should be clipped in camera space. For each crossing edge, interpolate the intersection at the near depth and keep the portion in front. The demo keeps the whole mesh well beyond the near plane, so all its vertices can be projected directly. [The culling and lighting lesson](/learn/animation-and-physics/motion-culling-and-lighting) adds face orientation and shading.

<!-- learn:experiment motion-wire -->

## Example · Spin a cube and inspect its wireframe

Click the canvas to toggle fills. The edges connect indexed vertices. The diagonal across each face is visible only in wireframe mode.

```ts
// src/main.ts
export {}

type Point3 = { x: number; y: number; z: number }
type Triangle = [number, number, number]

const vertices: Point3[] = [
  { x: -72, y: -72, z: -72 }, { x: 72, y: -72, z: -72 },
  { x: 72, y: 72, z: -72 }, { x: -72, y: 72, z: -72 },
  { x: -72, y: -72, z: 72 }, { x: 72, y: -72, z: 72 },
  { x: 72, y: 72, z: 72 }, { x: -72, y: 72, z: 72 },
]
const faces: [number, number, number, number][] = [
  [0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4],
  [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7],
]
const colors = ['#76b7ff', '#43c6ac', '#ffcc66', '#df8fe8', '#ff8075', '#91b58c']

function transform(p: Point3, angle: number, xOffset: number): Point3 {
  const x = p.x * Math.cos(angle) + p.z * Math.sin(angle)
  const z = -p.x * Math.sin(angle) + p.z * Math.cos(angle)
  return {
    x: x + xOffset,
    y: p.y * Math.cos(0.35) - z * Math.sin(0.35),
    z: p.y * Math.sin(0.35) + z * Math.cos(0.35) + 375,
  }
}

function trianglesOf([a, b, c, d]: [number, number, number, number]): Triangle[] {
  return [[a, b, c], [a, c, d]]
}

const canvas = document.createElement('canvas')
canvas.width = 640
canvas.height = 360
canvas.style.cssText = 'display:block;max-width:100%;height:auto'
document.querySelector('#app')!.append(canvas)
const ctx = canvas.getContext('2d')!
let wireframe = false
canvas.addEventListener('pointerdown', () => { wireframe = !wireframe })

function frame(now: number) {
  const time = now / 1000
  const camera = vertices.map((p) => transform(p, time * 0.9, Math.sin(time) * 70))
  const projected = camera.map(({ x, y, z }) => ({
    x: canvas.width / 2 + 410 * x / z,
    y: canvas.height / 2 + 410 * y / z,
  }))
  const triangles = faces.flatMap((face, i) => trianglesOf(face).map(([a, b, c]) => ({
    a, b, c, color: colors[i], depth: (camera[a].z + camera[b].z + camera[c].z) / 3,
  })))

  ctx.fillStyle = '#18202d'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  for (const { a, b, c, color } of triangles.sort((u, v) => v.depth - u.depth)) {
    ctx.beginPath()
    ctx.moveTo(projected[a].x, projected[a].y)
    ctx.lineTo(projected[b].x, projected[b].y)
    ctx.lineTo(projected[c].x, projected[c].y)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.strokeStyle = wireframe ? '#76b7ff' : color
    if (!wireframe) ctx.fill()
    ctx.stroke()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
```

Try making the x offset a function of pointer position. Keep the same transform for all vertices so the mesh moves as one object.

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples). This Canvas 2D example runs without the PixiJS scene helper.
