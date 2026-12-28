## Colors and pixels

Write packed RGB as `0xRRGGBB` or pass a supported CSS color string. Set `alpha` separately on a view or paint. To pack byte channels, use `(r << 16) | (g << 8) | b`. To unpack them, use `(rgb >>> 16) & 255`, `(rgb >>> 8) & 255`, and `rgb & 255`. TypeScript represents these values as `number`. Bitwise operations coerce numbers to `32`-bit integers, so for a packed value with a high alpha byte use `>>> 0` if you need the unsigned interpretation. Canvas `ImageData` uses consecutive R, G, B, A bytes for each pixel.

Set `sprite.tint` for multiplicative coloring. A white texture gives you the full tint color, while black areas stay black. For channel mixing, brightness, and saturation, use a `ColorMatrixFilter`. A `BlurFilter` is useful for soft focus. Reuse an existing filter and animate its strength. Filters render to intermediate textures, so limit their target area and avoid applying them to every particle.

## Drawing paths and gradients

Build a shape or path with `Graphics`, then apply `fill` or `stroke`. Use `moveTo` and `lineTo` for polylines, `quadraticCurveTo` for one control point, and `bezierCurveTo` for two. Use `closePath` for polygons. A quadratic curve usually misses its control point. If it must pass through point M at `t = 0.5`, set the control point to `2 * M - (start + end) / 2` on each axis. Join curves with aligned tangents at the point where they meet for a smooth transition.

A `FillGradient` supplies linear or radial color stops at offsets from `0` to `1`. Its default coordinates are normalized to the shape. Give colors an alpha component when a gradient should fade. Create static geometry once. Call `clear()` and rebuild only when the geometry itself changes.

## Textures and assets

Load a URL with `await Assets.load<Texture>(url)` and pass the texture to a `Sprite`. Put external images in the project’s public directory or import URLs through the bundler. Use a sprite sheet to share a texture among many frames. Generated graphics can stay as `Graphics`, be rendered into a texture, or use a Canvas surface via `Texture.from(canvas)`. When pixel contents change after creating a Canvas texture, call `texture.source.update()`. Share frequently reused textures and unload them only after their consumers are gone.

<!-- learn:experiment motion-paint -->

## Example · Curve, gradient, and a generated bitmap

Here the quadratic crosses its chosen midpoint. The bitmap illustrates tinting and an animated blur and needs no external file.

```ts
// src/main.ts
import { BlurFilter, FillGradient, Graphics, Sprite, Texture } from 'pixi.js'
import { createScene } from './scene'

type Point = { x: number; y: number }

function controlForMidpoint(start: Point, midpoint: Point, end: Point): Point {
  return {
    x: 2 * midpoint.x - (start.x + end.x) / 2,
    y: 2 * midpoint.y - (start.y + end.y) / 2,
  }
}

const app = await createScene()
const gradient = new FillGradient({
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
  colorStops: [
    { offset: 0, color: 0x376bdf },
    { offset: 1, color: 0x43c6ac },
  ],
})
const card = new Graphics().roundRect(32, 32, 576, 296, 18).fill(gradient)
const control = controlForMidpoint({ x: 70, y: 230 }, { x: 240, y: 112 }, { x: 410, y: 230 })
const curve = new Graphics().moveTo(70, 230)
  .quadraticCurveTo(control.x, control.y, 410, 230)
  .stroke({ width: 4, color: 0xffffff, alpha: 0.8 })

const bitmap = document.createElement('canvas')
bitmap.width = bitmap.height = 96
const pixels = bitmap.getContext('2d')!
pixels.fillStyle = 'white'
pixels.fillRect(12, 12, 72, 72)
pixels.clearRect(34, 34, 28, 28)

const sprite = new Sprite(Texture.from(bitmap))
sprite.anchor.set(0.5)
sprite.position.set(490, 180)
sprite.tint = 0xffcc66
const blur = new BlurFilter({ strength: 2 })
sprite.filters = [blur]
app.stage.addChild(card, curve, sprite)

let time = 0
app.ticker.add(({ deltaMS }) => {
  time += deltaMS / 1000
  sprite.rotation = time
  blur.strength = 2 + 1.5 * Math.sin(time * 3)
})
```

[Graphics](https://pixijs.com/8.x/guides/components/scene-objects/graphics) · [Filters](https://pixijs.com/8.x/guides/components/filters) · [Assets](https://pixijs.com/8.x/guides/components/assets)

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
