## From press to release

Make the object interactive and start a drag on `pointerdown`. Store the pointer ID and pointer-to-center offset. Use stage `globalpointermove` so holding the pointer off the object still moves it. Convert coordinates to the object’s parent space before applying the offset. You can also give the user visual feedback by changing the cursor or the view’s alpha.

For a drag that can leave the canvas, native pointer capture keeps move and release events targeted at the canvas. Handle `pointerup`, `pointercancel`, and `lostpointercapture` to end the interaction. If staying entirely in PixiJS, handle `pointerupoutside` as well. Pause physics on the body while it is under pointer control.

## Estimate throw velocity

Measure recent position differences in parent-space pixels and divide by the elapsed seconds. Release the object with that velocity and resume the simulation. A short sample window reduces jitter. Expire old movement samples after a pause so a stationary release stays stationary. Clear velocity on cancellation.

<!-- learn:experiment motion-throw -->

## Example · Throw a ball

Drag the ball and let go. Pause before releasing to leave the ball in place. The scene uses a fixed stage with no transform, so PixiJS’s renderer can map native events directly to simulation coordinates.

```ts
// src/main.ts
import { Graphics, Point } from 'pixi.js'
import { createScene } from './scene'

const app = await createScene()
const radius = 24
const ball = new Graphics().circle(0, 0, radius).fill(0x43c6ac)
ball.eventMode = 'static'
ball.cursor = 'grab'
app.stage.addChild(ball)

type Sample = { x: number; y: number; time: number }
type Drag = { id: number; offsetX: number; offsetY: number; samples: Sample[] }

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))
let body = { x: 320, y: 180, vx: 0, vy: 0 }
let drag: Drag | undefined
const pointer = new Point()
ball.position.set(body.x, body.y)

ball.on('pointerdown', (event) => {
  if (drag || event.button !== 0) return
  const { x, y } = event.getLocalPosition(app.stage)
  drag = {
    id: event.pointerId,
    offsetX: body.x - x,
    offsetY: body.y - y,
    samples: [{ x: body.x, y: body.y, time: performance.now() }],
  }
  body = { ...body, vx: 0, vy: 0 }
  ball.cursor = 'grabbing'
  app.canvas.setPointerCapture(event.pointerId)
})

app.canvas.addEventListener('pointermove', (event) => {
  if (drag?.id !== event.pointerId) return
  app.renderer.events.mapPositionToPoint(pointer, event.clientX, event.clientY)
  body = {
    ...body,
    x: clamp(pointer.x + drag.offsetX, radius, app.screen.width - radius),
    y: clamp(pointer.y + drag.offsetY, radius, app.screen.height - radius),
  }
  const time = performance.now()
  drag.samples = drag.samples.filter((sample) => time - sample.time <= 90)
  drag.samples.push({ x: body.x, y: body.y, time })
})

function finish(event: PointerEvent) {
  if (drag?.id !== event.pointerId) return
  const first = drag.samples[0]
  const last = drag.samples.at(-1)!
  const seconds = (last.time - first.time) / 1000
  if (event.type === 'pointerup' && performance.now() - last.time < 85 && seconds > 0) {
    body = { ...body, vx: (last.x - first.x) / seconds, vy: (last.y - first.y) / seconds }
  }
  drag = undefined
  ball.cursor = 'grab'
}

app.canvas.addEventListener('pointerup', finish)
app.canvas.addEventListener('pointercancel', finish)
app.canvas.addEventListener('lostpointercapture', finish)

app.ticker.add(({ deltaMS }) => {
  if (!drag) {
    const dt = deltaMS / 1000
    const x = body.x + body.vx * dt
    const y = body.y + body.vy * dt
    const nextX = clamp(x, radius, app.screen.width - radius)
    const nextY = clamp(y, radius, app.screen.height - radius)
    const dragFactor = Math.exp(-1.3 * dt)
    body = {
      x: nextX,
      y: nextY,
      vx: body.vx * dragFactor * (x === nextX ? 1 : -0.75),
      vy: body.vy * dragFactor * (y === nextY ? 1 : -0.75),
    }
  }
  ball.position.set(body.x, body.y)
})
```

[PixiJS pointer events](https://pixijs.com/8.x/guides/components/events)

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
