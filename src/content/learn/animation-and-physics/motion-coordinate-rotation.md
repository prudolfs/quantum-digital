## Rotate a point or its coordinate frame

For a point relative to a pivot, a rotation by angle `a` gives `x′ = x cos(a) - y sin(a)` and `y′ = x sin(a) + y cos(a)`. Translate the pivot to the origin first and restore it afterward. Precompute sine and cosine when rotating multiple points by the same angle. The inverse rotation uses `-a`.

To bounce from an angled line, build a tangent `t` along the line and a perpendicular unit normal `n`. Relative to a point on the line, the dot products with `t` and `n` are the local coordinates. The normal coordinate of the center is its signed distance from the line. The line then behaves like a horizontal floor in local space.

## Finite surfaces and one-sided contact

A circle nearing a one-sided surface makes contact when its center’s signed distance reaches its radius. Solve for when it crosses that height and check the tangential coordinate at that time. A crossing beyond the segment can fall off its edge. For a two-sided solid segment with rounded contact at the ends, also test the circle against endpoint circles and keep the earliest contact.

Reflect only the approaching normal component. In world coordinates use `v′ = v - (1 + restitution) * dot(v, n) * n`. Checking approach direction and the preceding position prevents a ball below a one-sided surface from jumping back above it. For several ramps, choose the earliest time of impact and then test any remaining motion against the other surfaces.

<!-- learn:experiment motion-ramp -->

## Example · Drop a ball onto two ramps

Click to start the ball above the first ramp. The demo sweeps the circle over each ramp face for the current time step and uses the first contact.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Vector = { x: number; y: number }
type Surface = { a: Vector; b: Vector }
type Body = { position: Vector; velocity: Vector }

const dot = (a: Vector, b: Vector) => a.x * b.x + a.y * b.y
const subtract = (a: Vector, b: Vector): Vector => ({ x: a.x - b.x, y: a.y - b.y })
const advance = (p: Vector, v: Vector, time: number): Vector => ({
  x: p.x + v.x * time, y: p.y + v.y * time,
})

function sweep(body: Body, surface: Surface, radius: number, dt: number) {
  const edge = subtract(surface.b, surface.a)
  const length = Math.hypot(edge.x, edge.y)
  const tangent = { x: edge.x / length, y: edge.y / length }
  const normal = { x: tangent.y, y: -tangent.x }
  const distance = dot(subtract(body.position, surface.a), normal)
  const speed = dot(body.velocity, normal)
  if (speed >= 0 || distance < radius - 1e-8) return
  const time = Math.max(0, (radius - distance) / speed)
  if (time > dt) return
  const center = advance(body.position, body.velocity, time)
  const along = dot(subtract(center, surface.a), tangent)
  if (along < 0 || along > length) return
  return { time, normal, speed }
}

const radius = 12
const ramps: Surface[] = [
  { a: { x: 50, y: 125 }, b: { x: 355, y: 210 } },
  { a: { x: 200, y: 325 }, b: { x: 600, y: 255 } },
]

function step(body: Body, dt: number): Body {
  let velocity = { x: body.velocity.x, y: body.velocity.y + 560 * dt }
  let position = body.position
  let remaining = dt
  for (let i = 0; i < 4 && remaining > 0; i++) {
    const motion = { position, velocity }
    const hit = ramps.map((ramp) => sweep(motion, ramp, radius, remaining))
      .filter((contact) => contact !== undefined)
      .sort((a, b) => a.time - b.time)[0]
    if (!hit) return { position: advance(position, velocity, remaining), velocity }
    position = advance(position, velocity, hit.time)
    velocity = advance(velocity, hit.normal, -1.65 * hit.speed)
    remaining -= hit.time
  }
  return { position, velocity }
}

const app = await createScene()
const rails = new Graphics()
for (const { a, b } of ramps) {
  rails.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: 4, color: 0x76b7ff })
}
const view = new Graphics().circle(0, 0, radius).fill(0xffcc66)
app.stage.addChild(rails, view)

const launch = (x: number): Body => ({ position: { x, y: 25 }, velocity: { x: 35, y: 0 } })
let body = launch(145)
app.stage.on('pointerdown', (event) => {
  body = launch(event.getLocalPosition(app.stage).x)
})
app.ticker.add(({ deltaMS }) => {
  body = step(body, deltaMS / 1000)
  if (body.position.y > app.screen.height + radius) body = launch(145)
  view.position.set(body.position.x, body.position.y)
})
```

Reverse the endpoints and observe which side of a ramp receives the bounce. In this example the normal points upward for a ramp whose endpoints run from left to right.

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
