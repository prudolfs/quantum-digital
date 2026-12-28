## Narrow phase for irregular shapes

An axis-aligned bounding box gives a quick rejection test. Once two boxes overlap, choose a narrow phase that suits the geometry. Circles use squared center distance, convex polygons can use the separating axis theorem, and irregular silhouettes can use alpha masks.

A Canvas 2D image read gives interleaved RGBA bytes. For a sprite with holes or soft edges, keep the alpha channel and choose a threshold from `1` to `255`. A threshold of `1` accepts any coverage. Higher thresholds make faint antialiased edges less likely to register. Precompute masks for static artwork. The example uses integer translations, upright sprites, and a top-left anchor. With arbitrary transforms, map the same world-space sample through each sprite’s inverse transform, then account for anchor, texture frame, and any atlas trimming. For a changing vector silhouette, rasterize it into a new mask when its geometry changes. [PixiJS scene graph](https://pixijs.com/8.x/guides/concepts/scene-graph)

## Broad phase for many objects

Insert each object’s bounds into every grid cell it covers. Objects in the same bucket become candidates. An object can share several buckets with the same neighbor, so deduplicate pairs before the narrow phase. Use floor division so cells work at negative coordinates. Large cells increase candidate count. Small cells increase the number of insertions per object. Measure both on the actual distribution. A spatial query can also find neighbors for flocking, visibility, or interaction prompts.

The grid below treats bounds as half-open intervals. Its collision rule requires shared interior pixels. Fast objects can still tunnel between discrete samples. Substeps or a swept test address that case.

<!-- learn:experiment motion-silhouette -->

## Example · Match overlapping silhouettes

Move the pointer to move the cyan ring. An object turns orange when its solid pixels overlap the ring. Place a small object in the hole to see the difference between box overlap and a mask hit.

```ts
// src/main.ts
import { Sprite, Texture } from 'pixi.js'
import { createScene } from './scene'

type Body = { x: number; y: number; size: number; alpha: Uint8Array }

function makeMask(size: number, innerRadius: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = 'white'
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2 - 1, 0, 2 * Math.PI)
  ctx.fill()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, innerRadius, 0, 2 * Math.PI)
  ctx.fill()
  const rgba = ctx.getImageData(0, 0, size, size).data
  const alpha = Uint8Array.from({ length: size * size }, (_, i) => rgba[4 * i + 3]!)
  return { size, alpha, texture: Texture.from(canvas) }
}

function overlaps(a: Body, b: Body, threshold = 128) {
  const right = Math.min(a.x + a.size, b.x + b.size)
  const bottom = Math.min(a.y + a.size, b.y + b.size)
  for (let y = Math.max(a.y, b.y); y < bottom; y++) {
    for (let x = Math.max(a.x, b.x); x < right; x++) {
      const ai = (y - a.y) * a.size + x - a.x
      const bi = (y - b.y) * b.size + x - b.x
      if (a.alpha[ai]! >= threshold && b.alpha[bi]! >= threshold) return true
    }
  }
  return false
}

function* cells(body: Body, cellSize: number) {
  for (let row = Math.floor(body.y / cellSize); row <= Math.floor((body.y + body.size - 1) / cellSize); row++) {
    for (let col = Math.floor(body.x / cellSize); col <= Math.floor((body.x + body.size - 1) / cellSize); col++) {
      yield `${col},${row}`
    }
  }
}

function buildGrid(bodies: readonly Body[], cellSize: number) {
  const grid = new Map<string, number[]>()
  bodies.forEach((body, index) => {
    for (const key of cells(body, cellSize)) {
      const bucket = grid.get(key) ?? []
      bucket.push(index)
      grid.set(key, bucket)
    }
  })
  return grid
}

const app = await createScene()
const ring = makeMask(86, 28)
const disk = makeMask(38, 0)
const bodies = Array.from({ length: 60 }, (_, i) => ({
  ...disk, x: 18 + (i % 10) * 62, y: 17 + Math.floor(i / 10) * 56,
}))
const views = bodies.map((body) => {
  const view = new Sprite(body.texture)
  view.position.set(body.x, body.y)
  app.stage.addChild(view)
  return view
})
const probe = app.stage.addChild(new Sprite(ring.texture))
const grid = buildGrid(bodies, 48)

function draw(x: number, y: number) {
  const body = { ...ring, x: Math.round(x - ring.size / 2), y: Math.round(y - ring.size / 2) }
  const candidates = new Set<number>()
  for (const key of cells(body, 48)) {
    for (const index of grid.get(key) ?? []) candidates.add(index)
  }
  views.forEach((view, i) => {
    view.tint = candidates.has(i) && overlaps(body, bodies[i]!) ? 0xff9f68 : 0x62798e
  })
  probe.position.set(body.x, body.y)
  probe.tint = 0x5eead4
}

app.stage.on('pointermove', ({ global }) => draw(global.x, global.y))
draw(320, 180)
```

## Related lessons

- Review broad-phase and circle overlap first. [Collision detection](/learn/animation-and-physics/motion-collision-detection)
- Review how contact logic changes when you switch coordinate frames. [Coordinate rotation and angled bounces](/learn/animation-and-physics/motion-coordinate-rotation)

## Run the examples

Create a project with Vite’s vanilla TypeScript template. Each lesson contains one complete `src/main.ts` example and uses the same scene helper. [Vite guide](https://vite.dev/guide/)

```sh
npm create vite@latest advanced-animation-lab -- --template vanilla-ts
cd advanced-animation-lab
npm install
npm install pixi.js@8
npm run dev
```

Save this as `src/scene.ts`. Copy the example you want to run into `src/main.ts`. The examples generate their own artwork. The [camera and microphone demo](/learn/animation-and-physics/advanced-camera-and-microphone) requests device permissions on localhost or HTTPS. The [filter demo](/learn/animation-and-physics/advanced-fragment-shaders-and-filters) selects WebGL for GLSL. [PixiJS application guide](https://pixijs.com/8.x/guides/components/application)

```ts
// src/scene.ts
import { Application } from 'pixi.js'

export async function createScene(
  width = 640,
  height = 360,
  preference: 'webgl' | 'webgpu' = 'webgl',
) {
  const app = new Application()
  await app.init({
    width, height, preference, background: 0x18202d, antialias: true,
    autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, 2),
  })
  document.querySelector('#app')!.append(app.canvas)
  app.canvas.style.cssText = 'display:block;max-width:100%;height:auto;touch-action:none'
  app.stage.eventMode = 'static'
  app.stage.hitArea = app.screen
  return app
}
```

The examples use logical pixels, seconds, and radians. Functions handle geometry, simulation, and interpolation with plain data. Ticker callbacks, pointer listeners, and media handlers connect that data to PixiJS and the browser. [PixiJS ticker guide](https://pixijs.com/8.x/guides/components/ticker)
