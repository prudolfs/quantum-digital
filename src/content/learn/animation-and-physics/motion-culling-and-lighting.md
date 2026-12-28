## Winding and face normals

List a face’s vertices in a consistent order around its outward side. Compute two edges, `B - A` and `C - A`, and cross them to get an outward normal. Reversing the vertex order reverses the normal. Skip degenerate triangles whose normal has zero length.

For a perspective camera at the origin, the vector toward the camera from point A is `-A`. Keep the face when `dot(normal, -A) > 0`. In screen space, the sign of a triangle’s signed area also tells you its winding for triangles fully in front of the camera. The y-down coordinate system determines which sign corresponds to each orientation.

<!-- learn:experiment motion-culling -->

## Ordering and directional light

Backface culling is appropriate for closed opaque solids. A sheet of paper or translucent surface may need both sides drawn. Culling removes rear-facing polygons, while depth sorting orders the remaining surfaces across objects. Sorting by depth is convenient for small meshes. Intersecting polygons and some overlapping depth cycles need splitting or a depth buffer.

Normalize the face normal and the vector pointing toward a distant light. A diffuse Lambert term is `max(0, dot(normal, light))`. Mix in an ambient term so surfaces facing away from the light are still visible. Multiply the base color by the resulting brightness for a flat-shaded face. Using a different normal at each vertex and interpolating lighting values can produce a smoother surface.

<!-- learn:experiment motion-light -->

## Example · Shade and cull the spinning cube

Move the pointer to move the light. Click to switch between flat unlit faces and Lambert shading.

```ts
// src/main.ts
export {}

type Vec3 = { x: number; y: number; z: number }

const subtract = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z })
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z

function cross(a: Vec3, b: Vec3): Vec3 {
  return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x }
}

function unit(v: Vec3): Vec3 {
  const length = Math.hypot(v.x, v.y, v.z) || 1
  return { x: v.x / length, y: v.y / length, z: v.z / length }
}

const cameraOrigin = { x: 0, y: 0, z: 0 }
const size = 76
const vertices = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
].map(([x, y, z]) => ({ x: size * x, y: size * y, z: size * z }))
const faces = [
  [0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4],
  [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7],
]

const canvas = document.createElement('canvas')
canvas.width = 640
canvas.height = 360
canvas.style.cssText = 'display:block;max-width:100%;height:auto'
document.querySelector('#app')!.append(canvas)
const ctx = canvas.getContext('2d')!
let light = unit({ x: -0.5, y: -0.7, z: -1 })
let lit = true

canvas.addEventListener('pointermove', (event) => {
  const bounds = canvas.getBoundingClientRect()
  light = unit({
    x: 2 * (event.clientX - bounds.left) / bounds.width - 1,
    y: 2 * (event.clientY - bounds.top) / bounds.height - 1,
    z: -1,
  })
})
canvas.addEventListener('pointerdown', () => { lit = !lit })

function frame(now: number) {
  const angle = now * 0.0007
  const sin = Math.sin(angle)
  const cos = Math.cos(angle)
  const points = vertices.map(({ x, y, z }) => {
    const depth = -x * sin + z * cos
    return {
      x: x * cos + z * sin,
      y: y * Math.cos(0.45) - depth * Math.sin(0.45),
      z: y * Math.sin(0.45) + depth * Math.cos(0.45) + 360,
    }
  })
  const visible = faces.map((face) => {
    const polygon = face.map((index) => points[index])
    const [a, b, c] = polygon
    const normal = unit(cross(subtract(b, a), subtract(c, a)))
    const depth = polygon.reduce((sum, p) => sum + p.z, 0) / polygon.length
    return { polygon, normal, depth }
  }).filter(({ polygon, normal }) => dot(normal, subtract(cameraOrigin, polygon[0])) > 0)
    .sort((a, b) => b.depth - a.depth)

  ctx.fillStyle = '#18202d'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  for (const { polygon, normal } of visible) {
    const shade = lit ? 0.22 + 0.78 * Math.max(0, dot(normal, light)) : 1
    const color = [118, 183, 255].map((channel) => Math.round(channel * shade))
    ctx.beginPath()
    polygon.forEach(({ x, y, z }, i) => {
      const px = canvas.width / 2 + 390 * x / z
      const py = canvas.height / 2 + 390 * y / z
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    })
    ctx.closePath()
    ctx.fillStyle = `rgb(${color.join(', ')})`
    ctx.fill()
    ctx.strokeStyle = '#385474'
    ctx.stroke()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
```

Reverse one face’s winding and observe when it disappears. Restore the consistent winding before experimenting with the ambient term or the light direction.

## Draw order for the cube

1. Rotate the vertices into camera space and compute the face normals there.
2. Cull faces turned away from the viewer.
3. Sort the visible faces by depth.
4. Draw the farthest first, computing each face’s light intensity from its normal and the light direction.

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples). This Canvas 2D example runs without the PixiJS scene helper.
