## Bounds, points, and shapes

Start by choosing a collision shape appropriate to the motion. PixiJS’s `getBounds()` gives a world-space axis-aligned bounding box, which can include empty space around a rotated sprite. For two boxes in the same coordinate system, compare interval overlap separately on x and y. To test a point, compare its coordinates with the same intervals.

An interactive PixiJS object can have a `hitArea` such as a `Circle` or `Polygon` in local coordinates. To use the same shape in a simulation query, convert the world point with `view.toLocal(point)` and pass its x and y to the shape’s `contains` method. Keep physical shapes in model coordinates when you want collisions to be independent of drawing and event settings. Pixel-level checks need a bitmap mask or a sampled alpha channel.

## Distance and multiple objects

For circles, compare `dx * dx + dy * dy` with `(radiusA + radiusB) ** 2`. Strict less-than detects overlap, and less-than-or-equal includes tangency. Recover the penetration depth by subtracting the actual distance from the combined radii. Use the center-to-center unit vector as the normal. Coincident centers need a fallback direction.

Loop with `i < j` to test each pair once. For many objects, a grid or a spatial tree can reject distant pairs before the exact check. Separate **detection** from **response**. Overlap can trigger a color change, a spring force, or an impulse. At high speed, consider swept collision tests or smaller time steps because two objects can cross between samples.

<!-- learn:experiment motion-circles -->

## Example · Visualize circle collisions

Move the yellow sensor into any circle. This example compares every pair and collects their contact points for display. It leaves motion and collision detection independent.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Circle = { x: number; y: number; radius: number }

function overlap(a: Circle, b: Circle) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const limit = a.radius + b.radius
  const distanceSquared = dx * dx + dy * dy
  if (distanceSquared >= limit * limit) return
  const distance = Math.sqrt(distanceSquared)
  return {
    nx: distance === 0 ? 1 : dx / distance,
    ny: distance === 0 ? 0 : dy / distance,
    depth: limit - distance,
  }
}

const app = await createScene()
const display = new Graphics()
app.stage.addChild(display)

const fixed: Circle[] = [
  { x: 150, y: 100, radius: 34 },
  { x: 280, y: 225, radius: 45 },
  { x: 425, y: 140, radius: 50 },
  { x: 508, y: 245, radius: 28 },
]
let sensor: Circle = { x: 320, y: 180, radius: 30 }
app.stage.on('globalpointermove', (event) => {
  const { x, y } = event.getLocalPosition(app.stage)
  sensor = { ...sensor, x, y }
})

app.ticker.add(() => {
  const circles = [...fixed, sensor]
  const touching = new Set<number>()
  const contacts: { x: number; y: number }[] = []
  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      const a = circles[i]
      const contact = overlap(a, circles[j])
      if (!contact) continue
      touching.add(i)
      touching.add(j)
      const reach = a.radius - contact.depth / 2
      contacts.push({ x: a.x + contact.nx * reach, y: a.y + contact.ny * reach })
    }
  }

  display.clear()
  circles.forEach((circle, index) => {
    const color = touching.has(index) ? 0xff8075 : circle === sensor ? 0xffcc66 : 0x76b7ff
    display.circle(circle.x, circle.y, circle.radius).fill(color)
  })
  for (const point of contacts) display.circle(point.x, point.y, 4).fill(0xffffff)
})
```

For a soft collision, use `stiffness * depth` as a repelling force along the normal. Apply opposing forces to the two circles and add them to the acceleration from the rest of the simulation.

## Related lessons

- See how a broad overlap test leads to an accurate silhouette test. [Advanced collision detection](/learn/animation-and-physics/advanced-collision-detection)

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
