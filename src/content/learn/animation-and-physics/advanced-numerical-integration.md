## Integrate a changing force

A state holds position and velocity. An acceleration function can depend on position, velocity, and time. The derivative of the state is `(velocity, acceleration)`. Explicit Euler uses that derivative at the start of the step. On an undamped spring it steadily adds energy. Semi-implicit Euler updates velocity first and then moves using the new velocity. Its energy behavior is often better at a suitable step size.

Midpoint RK2 samples the derivative at a trial half-step. Classical RK4 uses four samples with weights `1`, `2`, `2`, `1` divided by `6`. Each sample must recompute the force from its trial state and time. Strong forces, collisions, and other abrupt changes may still require smaller steps or explicit collision handling.

<!-- learn:experiment motion-integration -->

## Verlet points and constraints

Position Verlet keeps each particle’s current and previous position. With a fixed time step, its displacement is approximately `current - previous`. The update is `next = current + displacement + acceleration × dt²`. A rigid stick corrects its endpoints toward a rest distance. Split the correction by inverse mass, with a pinned point assigned zero inverse mass. Iterate the constraints, including boundaries, after integrating. To build a hinge, let two sticks share a point and add an angle constraint only when the joint needs limits. Braced triangles preserve shape better than unbraced rectangles.

This example uses a fixed-step accumulator and limits catch-up after long pauses. Smaller timesteps or more solver iterations help when the rope stretches under load. [PixiJS ticker guide](https://pixijs.com/8.x/guides/components/ticker)

<!-- learn:experiment motion-rope -->

## Example · Compare integrators and move a Verlet rope

Four dots start with the same displacement on an undamped spring. Top to bottom they use Euler, semi-implicit Euler, midpoint RK2, and RK4. Move the pointer to move the rope’s pinned end. Click to reset the oscillators.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type State = { x: number; v: number }
const derivative = ({ x, v }: State): State => ({ x: v, v: -22 * x })
const offset = (s: State, d: State, dt: number): State => ({ x: s.x + d.x * dt, v: s.v + d.v * dt })

function euler(s: State, dt: number) {
  return offset(s, derivative(s), dt)
}

function semiImplicit(s: State, dt: number) {
  const v = s.v + derivative(s).v * dt
  return { x: s.x + v * dt, v }
}

function midpoint(s: State, dt: number) {
  return offset(s, derivative(offset(s, derivative(s), dt / 2)), dt)
}

function rk4(s: State, dt: number) {
  const a = derivative(s)
  const b = derivative(offset(s, a, dt / 2))
  const c = derivative(offset(s, b, dt / 2))
  const d = derivative(offset(s, c, dt))
  return offset(s, {
    x: a.x + 2 * b.x + 2 * c.x + d.x,
    v: a.v + 2 * b.v + 2 * c.v + d.v,
  }, dt / 6)
}

type Point = { x: number; y: number; px: number; py: number }
const linkLength = 14

function ropeStep(previous: readonly Point[], pin: { x: number; y: number }, dt: number) {
  const points = previous.map(({ x, y, px, py }, i) => i === 0
    ? { ...pin, px: pin.x, py: pin.y }
    : { x: x + (x - px) * 0.995, y: y + (y - py) * 0.995 + 540 * dt * dt, px: x, py: y })
  for (let iteration = 0; iteration < 8; iteration++) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1]!
      const b = points[i]!
      const dx = b.x - a.x
      const dy = b.y - a.y
      const length = Math.hypot(dx, dy)
      if (length === 0) continue
      const weightA = i === 1 ? 0 : 0.5
      const correction = (length - linkLength) / length
      a.x += dx * correction * weightA
      a.y += dy * correction * weightA
      b.x -= dx * correction * (1 - weightA)
      b.y -= dy * correction * (1 - weightA)
    }
  }
  return points
}

const app = await createScene()
const drawing = app.stage.addChild(new Graphics())
const integrators = [euler, semiImplicit, midpoint, rk4]
const colors = [0xff8066, 0xfbbf24, 0x9caaff, 0x5eead4]
const initial = () => integrators.map(() => ({ x: 52, v: 0 }))
let states = initial()
let pin = { x: 320, y: 180 }
let rope = Array.from({ length: 10 }, (_, i) => ({ x: 320 + i * linkLength, y: 180, px: 320 + i * linkLength, py: 180 }))
let accumulator = 0
const step = 1 / 60

app.stage.on('pointerdown', () => { states = initial() })
app.stage.on('pointermove', ({ global }) => { pin = { x: global.x, y: Math.min(global.y, 210) } })
app.ticker.add(({ elapsedMS }) => {
  accumulator += Math.min(elapsedMS / 1000, 0.1)
  while (accumulator >= step) {
    states = states.map((state, i) => integrators[i]!(state, step))
    rope = ropeStep(rope, pin, step)
    accumulator -= step
  }
  drawing.clear()
  states.forEach(({ x }, i) => {
    const y = 38 + i * 36
    drawing.moveTo(20, y).lineTo(620, y).stroke(0x536279)
    drawing.circle(320 + Math.max(-308, Math.min(308, x)), y, 7).fill(colors[i]!)
  })
  drawing.moveTo(pin.x, pin.y)
  for (const point of rope) drawing.lineTo(point.x, point.y)
  drawing.stroke({ color: 0xe7eef6, width: 3 })
  drawing.circle(pin.x, pin.y, 5).fill(0xfbbf24)
})
```

## Related lessons

- Start with the semi-implicit Euler step used by the ship. [Velocity and acceleration](/learn/animation-and-physics/position-velocity-and-time)
- Review fixed simulation steps before comparing integrators. [Tips and tricks](/learn/animation-and-physics/motion-tips-and-tricks)

## Example setup

Use the [advanced practice project and shared scene helper](/learn/animation-and-physics/advanced-collision-detection#run-the-examples). Replace `src/main.ts` with this example.
