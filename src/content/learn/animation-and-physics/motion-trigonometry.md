## Angles and screen coordinates

A full circle is `2 * Math.PI` radians or `360` degrees. Multiply degrees by `Math.PI / 180` to get radians. Multiply radians by `180 / Math.PI` to get degrees. JavaScript’s trig functions and PixiJS’s `rotation` both use radians. PixiJS also offers `angle` in degrees.

In the default screen coordinates, angle zero points right and positive angles turn visually clockwise. For a right triangle, sine is opposite over hypotenuse, cosine is adjacent over hypotenuse, and tangent is opposite over adjacent. A direction and distance become a displacement through `dx = distance * Math.cos(angle)` and `dy = distance * Math.sin(angle)`.

Use `Math.atan2(dy, dx)` to recover an angle across all four quadrants. `Math.asin` and `Math.acos` return principal angles for ratios between `−1` and `1`. Clamp a calculated ratio to that interval if floating-point error can push it outside. `Math.hypot(dx, dy)` gives the Pythagorean distance. Compare squared distances when you only need to know which distance is shorter.

<!-- learn:experiment motion-heading -->

## Waves and orbits

A sine wave is `center + amplitude * Math.sin(2 * Math.PI * frequency * time + phase)`. Use it for vertical movement while x advances linearly, or for a pulse by applying it to scale. Pick a center and amplitude whose sum and difference stay within the desired range. Combining angles of different frequencies yields a more complex repeating or slowly changing pattern.

For an ellipse use the same angle for x and y, but use different radii. Equal radii make a circle. To draw a sampled wave, advance x at equal intervals and evaluate sine at each x. To animate the wave, add a time-dependent phase.

<!-- learn:experiment motion-wave -->

## Example · Follow an ellipse and face the pointer

The arrow’s tip faces right in its local geometry, so it can use the pointer angle directly.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

const app = await createScene()
const center = { x: 320, y: 180 }
const orbit = new Graphics().ellipse(center.x, center.y, 210, 105)
  .stroke({ width: 1, color: 0x637185 })
const wave = new Graphics()
const arrow = new Graphics().poly([-18, -9, 20, 0, -18, 9]).fill(0xffcc66)
app.stage.addChild(orbit, wave, arrow)

let pointer = center
app.stage.on('globalpointermove', (event) => {
  const { x, y } = event.getLocalPosition(app.stage)
  pointer = { x, y }
})

let time = 0
app.ticker.add(({ deltaMS }) => {
  time += deltaMS / 1000
  const x = center.x + Math.cos(time) * 210
  const y = center.y + Math.sin(time) * 105
  arrow.position.set(x, y)
  if (pointer.x !== x || pointer.y !== y) {
    arrow.rotation = Math.atan2(pointer.y - y, pointer.x - x)
  }
  arrow.scale.set(1 + 0.2 * Math.sin(time * 4))

  wave.clear().moveTo(0, 325 + 14 * Math.sin(time * 3))
  for (let x = 8; x <= app.screen.width; x += 8) {
    wave.lineTo(x, 325 + 14 * Math.sin(x / 32 + time * 3))
  }
  wave.stroke({ width: 2, color: 0x76b7ff })
})
```

Try drawing a line from the arrow to the pointer and using its length to set the arrow’s opacity.

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
