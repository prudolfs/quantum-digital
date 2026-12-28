## Choose what happens at an edge

Use `app.screen` for the edges of a fixed scene. For a circle centered at `x` with radius `r`, it fully exits the right side when `x - r > width`. Remove its view and state, regenerate it with fresh state, or recycle it to the opposite side. Move both axes independently for wraparound. To wrap only after a circle fully leaves, wrap the center in the interval `[-r, width + r)`, whose length is `width + 2 * r`.

For a bounce, the center stays between `r` and `width - r`. Clamp an overlapping position to the wall and reflect its outward normal velocity. A restitution of `1` preserves the magnitude of that velocity. A value from `0` to `1` reduces it. The tangential component stays the same on a frictionless wall. Small time steps reduce overshoot. For fast bodies, compute the time of impact and use any remaining part of the step after reflecting.

<!-- learn:experiment motion-edges -->

## Friction and drag

A simple dry-friction model reduces speed by a fixed amount per second while preserving its direction. If `speed > 0`, multiply both components by `Math.max(0, speed - deceleration * dt) / speed`. This stops the object without reversing it. Exponential drag instead multiplies velocity by `Math.exp(-rate * dt)`. It approaches zero smoothly and works well for damping a ship. To reproduce a multiplier of `0.95` per frame at `60` FPS, use `0.95 ** (60 * dt)`.

<!-- learn:experiment motion-drag-race -->

## Example · Bounce inside the viewport

Click to launch the ball from the center. Each wall reflects its own velocity component, so a corner can reflect both.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Axis = { position: number; velocity: number }

function bounceAxis(axis: Axis, min: number, max: number, restitution: number): Axis {
  if (axis.position < min) {
    return { position: min, velocity: axis.velocity < 0 ? -axis.velocity * restitution : axis.velocity }
  }
  if (axis.position > max) {
    return { position: max, velocity: axis.velocity > 0 ? -axis.velocity * restitution : axis.velocity }
  }
  return axis
}

const app = await createScene()
const radius = 16
const view = new Graphics().circle(0, 0, radius).fill(0xffcc66)
app.stage.addChild(view)

let x: Axis = { position: 320, velocity: 360 }
let y: Axis = { position: 180, velocity: 260 }
app.stage.on('pointerdown', (event) => {
  const point = event.getLocalPosition(app.stage)
  const angle = Math.atan2(point.y - 180, point.x - 320)
  x = { position: 320, velocity: 680 * Math.cos(angle) }
  y = { position: 180, velocity: 680 * Math.sin(angle) }
})

app.ticker.add(({ deltaMS }) => {
  const dt = deltaMS / 1000
  const drag = Math.exp(-0.45 * dt)
  x = bounceAxis({ position: x.position + x.velocity * dt, velocity: x.velocity * drag },
    radius, app.screen.width - radius, 0.84)
  y = bounceAxis({ position: y.position + y.velocity * dt, velocity: y.velocity * drag },
    radius, app.screen.height - radius, 0.84)
  view.position.set(x.position, y.position)
})
```

Try replacing the vertical drag with gravity. Once a ball settles on the floor, handle resting contact by holding its center at the floor radius and clearing tiny downward or bounce velocities.

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
