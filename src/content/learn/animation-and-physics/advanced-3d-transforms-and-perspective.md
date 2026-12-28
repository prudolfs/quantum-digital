## Position, rotation, and the camera

Keep points in model space. Rotate each point about the origin, translate the model into camera space, and then project to screen coordinates. For hierarchies, compose transforms from child to parent before the camera transform. Rotations around different axes generally produce different results when their order changes. The example applies yaw before pitch.

The camera looks along positive z. With a vertical field of view `fovY`, the focal length in pixels is `height / (2 × tan(fovY / 2))`. The point `(x, y, z)` lands at `(cx + f × x/z, cy + f × y/z)`. Here positive camera y points down. Shifting `(cx, cy)` moves the vanishing point. Clip geometry against a positive near plane before dividing by z. Simply dropping faces that cross that plane is a useful diagnostic but makes them pop out of view.

## Depth and screen-space picking

Sort nonintersecting faces back to front by average camera depth for a simple painter’s algorithm. A signed area can cull backfaces when each face has a consistent winding. Intersecting or cyclic overlaps require a depth buffer or splitting polygons. PixiJS draws the projected 2D shapes. A full 3D scene can use a 3D renderer alongside PixiJS. [PixiJS and Three.js integration](https://pixijs.com/8.x/guides/third-party/mixing-three-and-pixi)

Given a screen coordinate, the matching camera ray has direction `((sx - cx)/f, (sy - cy)/f, 1)`. Multiply by a known z to recover a point on that plane, or intersect the ray with a mesh to pick it. To point a model at a target, normalize `target - position` as its forward vector. Use cross products with a reference up vector to construct the other basis vectors, choosing a different reference when up and forward are parallel.

<!-- learn:experiment motion-camera -->

## Example · Project a rotating cube

Move the pointer to rotate. Click to switch the vertical field of view between `45°` and `70°`.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Vec3 = { x: number; y: number; z: number }
const vertices: Vec3[] = [
  { x: -65, y: -65, z: -65 }, { x: 65, y: -65, z: -65 },
  { x: 65, y: 65, z: -65 }, { x: -65, y: 65, z: -65 },
  { x: -65, y: -65, z: 65 }, { x: 65, y: -65, z: 65 },
  { x: 65, y: 65, z: 65 }, { x: -65, y: 65, z: 65 },
]
const faces = [
  { indices: [0, 3, 2, 1], color: 0x5eead4 },
  { indices: [4, 5, 6, 7], color: 0x76b7ff },
  { indices: [0, 1, 5, 4], color: 0xff9f68 },
  { indices: [3, 7, 6, 2], color: 0xfbbf24 },
  { indices: [0, 4, 7, 3], color: 0xbfb5ff },
  { indices: [1, 2, 6, 5], color: 0xf5a8bf },
]

function toCamera(point: Vec3, yaw: number, pitch: number, depth: number): Vec3 {
  const x = point.x * Math.cos(yaw) + point.z * Math.sin(yaw)
  const z = -point.x * Math.sin(yaw) + point.z * Math.cos(yaw)
  return {
    x,
    y: point.y * Math.cos(pitch) - z * Math.sin(pitch),
    z: depth + point.y * Math.sin(pitch) + z * Math.cos(pitch),
  }
}

function project({ x, y, z }: Vec3, focal: number, cx: number, cy: number) {
  return { x: cx + focal * x / z, y: cy + focal * y / z }
}

const app = await createScene()
const drawing = app.stage.addChild(new Graphics())
let yaw = 0.6
let pitch = 0.35
let fov = 45

function draw() {
  const cx = app.screen.width / 2
  const cy = app.screen.height / 2
  const focal = cy / Math.tan(fov * Math.PI / 360)
  const camera = vertices.map((point) => toCamera(point, yaw, pitch, 350))
  const visible = faces.map(({ indices, color }) => {
    const points = indices.map((i) => camera[i]!)
    const polygon = points.map((point) => project(point, focal, cx, cy))
    const [a, b, c] = polygon
    const signedArea = (b!.x - a!.x) * (c!.y - a!.y) - (b!.y - a!.y) * (c!.x - a!.x)
    const depth = points.reduce((sum, { z }) => sum + z, 0) / points.length
    return { signedArea, depth, polygon, color }
  }).filter(({ signedArea }) => signedArea < 0)

  drawing.clear()
  visible.sort((a, b) => b.depth - a.depth).forEach(({ polygon, color }) => {
    drawing.poly(polygon.flatMap(({ x, y }) => [x, y]))
      .fill(color).stroke({ width: 2, color: 0x18202d })
  })
}

app.stage.on('pointermove', ({ global }) => {
  yaw = (global.x / app.screen.width - 0.5) * 2 * Math.PI
  pitch = (global.y / app.screen.height - 0.5) * Math.PI
  draw()
})
app.stage.on('pointerdown', () => {
  fov = fov === 45 ? 70 : 45
  draw()
})
draw()
```

## Related lessons

- Review how a point maps from 3D to the screen. [3D basics](/learn/animation-and-physics/motion-3d-basics)
- Review the order of composed transforms. [Matrix math](/learn/animation-and-physics/motion-matrix-math)

## Example setup

Use the [advanced practice project and shared scene helper](/learn/animation-and-physics/advanced-collision-detection#run-the-examples). Replace `src/main.ts` with this example.
