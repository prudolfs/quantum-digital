## Store paths as commands

Start a subpath with `moveTo`, then build it with lines, quadratic curves, or cubic Bézier curves. A quadratic has one control point and a cubic has two. A discriminated union can store the command name and its coordinates for replay, undo, or serialization. Dispatch on the command name and emit it into a PixiJS `GraphicsContext`. Share a context when several views use identical geometry. For freehand drawing, collect pointer samples into a polyline and use curve interpolation to smooth it.

For compound paths, even-odd filling counts boundary crossings, while nonzero winding adds directional crossings. For an explicit enclosed hole in PixiJS, fill the outer shape, then add a hole with `.cut()`. Keep a hole fully inside its parent shape. [PixiJS graphics guide](https://pixijs.com/8.x/guides/components/scene-objects/graphics)

<!-- learn:experiment motion-curve -->

## Map textures onto triangles

A mesh has vertex positions, UV coordinates in texture space, and indices that select vertices for each triangle. Two triangles cover a quad. A grid of such triangles can bend a texture into a ribbon. A cylinder can use rings of vertices joined with triangles. A globe uses latitude rings and longitude segments. Duplicate vertices where the texture wraps so the two sides can use independent U coordinates.

Projection changes both position and texture interpolation. A quad drawn from projected coordinates with ordinary 2D UV interpolation can show a seam at its diagonal. For a perspective plane, use `PerspectiveMesh`. For general projected 3D surfaces, carry reciprocal depth and interpolate `u/z`, `v/z`, and `1/z`, then divide the first two by the third in a shader. [PixiJS mesh guide](https://pixijs.com/8.x/guides/components/scene-objects/mesh)

<!-- learn:experiment motion-texture -->

## Example · Edit a curve and a mesh

Move the pointer in the left half to change the curve’s control point. Move it in the right half to pull one corner of the textured quad. The mesh deliberately uses affine UV interpolation so you can see the diagonal under strong distortion.

```ts
// src/main.ts
import { Graphics, GraphicsContext, MeshSimple, Texture } from 'pixi.js'
import { createScene } from './scene'

type Point = { x: number; y: number }
function drawCurve(path: Graphics, control: Point) {
  path.clear()
    .moveTo(30, 250).quadraticCurveTo(control.x, control.y, 290, 250)
    .stroke({ width: 5, color: 0x5eead4 })
    .moveTo(30, 250).lineTo(control.x, control.y).lineTo(290, 250)
    .stroke({ width: 1, color: 0x8293aa })
    .circle(control.x, control.y, 6).fill(0xfbbf24)
}

function checkerTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const context = canvas.getContext('2d')!
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      context.fillStyle = (x + y) % 2 === 0 ? '#fbbf24' : '#385569'
      context.fillRect(x * 16, y * 16, 16, 16)
    }
  }
  return Texture.from(canvas)
}

const app = await createScene()
const curve = app.stage.addChild(new Graphics())
drawCurve(curve, { x: 160, y: 52 })

const ring = new GraphicsContext().circle(0, 0, 16).fill(0x76b7ff)
  .circle(0, 0, 8).cut()
app.stage.addChild(new Graphics(ring)).position.set(30, 250)
app.stage.addChild(new Graphics(ring)).position.set(290, 250)

const mesh = app.stage.addChild(new MeshSimple({
  texture: checkerTexture(),
  vertices: new Float32Array([350, 45, 600, 100, 590, 290, 350, 265]),
  uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]),
  indices: new Uint32Array([0, 1, 2, 0, 2, 3]),
}))
mesh.autoUpdate = true

app.stage.on('pointermove', ({ global }) => {
  if (global.x < 320) {
    drawCurve(curve, { x: global.x, y: global.y })
  } else {
    mesh.vertices[2] = Math.max(405, global.x)
    mesh.vertices[3] = Math.min(205, global.y)
  }
})
```

## Related lessons

- Review paths, fills, and generated textures before editing a mesh. [Rendering techniques](/learn/animation-and-physics/motion-rendering-techniques)

## Example setup

Use the [advanced practice project and shared scene helper](/learn/animation-and-physics/advanced-collision-detection#run-the-examples). Replace `src/main.ts` with this example.
