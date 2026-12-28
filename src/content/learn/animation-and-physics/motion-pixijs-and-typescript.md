## Modules, state, and the scene graph

A TypeScript module exports the types and functions other files need. Use a function to create a scene or a ball view and represent motion with a type such as `{ x: number; y: number; vx: number; vy: number }`. A step function can compute the next object from the old state and elapsed seconds. The call site applies that state to the display object.

`Application` provides the renderer, canvas, stage, and ticker. Use `Container` to group objects, `Graphics` for shapes, `Sprite` for textures, and `AnimatedSprite` for a sequence of textures. `stage.addChild(view)` puts a view in the scene. Children inherit their parents’ transforms and normally draw in child order. Changing a child’s position moves it in its parent’s coordinate space. Use `container.toLocal(globalPoint)` when converting a pointer or a world-space point into that space.

The canvas has logical dimensions for layout and a resolution for rasterization. The helper uses a fixed logical size and lets CSS shrink the canvas to fit the window while preserving its aspect ratio. When the scene itself should take on a new logical size, use PixiJS’s resize plugin with `resizeTo` and update layout and hit areas accordingly.

## Shared PixiJS scene

Save this file once as `src/scene.ts`. The stage hit area lets it receive pointer events over empty canvas.

```ts
// src/scene.ts
import { Application } from 'pixi.js'

export async function createScene(width = 640, height = 360) {
  const app = new Application()
  await app.init({
    width,
    height,
    background: 0x18202d,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
  })
  document.querySelector('#app')!.append(app.canvas)
  app.canvas.style.cssText = 'display:block;max-width:100%;height:auto;touch-action:none'
  app.stage.eventMode = 'static'
  app.stage.hitArea = app.screen
  return app
}
```

## Frame callbacks and input

Use a `for` loop to update a collection during one frame. Use `app.ticker.add(callback)` to run a callback on successive frames, and remove that same callback when it finishes. Convert `deltaMS` to seconds for motion. PixiJS can clamp or scale this delta. [The timing example](/learn/animation-and-physics/motion-tips-and-tricks) shows when to use a fixed simulation step or an absolute clock.

Make a display object interactive with `eventMode = 'static'`. A pointer event can bubble from its target up through the scene graph. Use `event.target` for the object that was hit and `event.currentTarget` for the listener’s object. The DOM handles keyboard events. Use `event.code` for physical control placement and `event.key` for the character or logical key. Clear held keys on blur and remove listeners when tearing down a scene in a long-lived application.

<!-- learn:experiment motion-parent -->

## Example · Pointer targets and keyboard movement

Click the canvas to move the dot. Use the arrow keys to move it continuously, or switch tabs and return to check that the keys reset.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

const app = await createScene()
const dot = new Graphics().circle(0, 0, 12).fill(0x76b7ff)
app.stage.addChild(dot)

const directions = new Map([
  ['ArrowLeft', { x: -1, y: 0 }],
  ['ArrowRight', { x: 1, y: 0 }],
  ['ArrowUp', { x: 0, y: -1 }],
  ['ArrowDown', { x: 0, y: 1 }],
])
const held = new Set<string>()
let position = { x: 320, y: 180 }

window.addEventListener('keydown', (event) => {
  if (!directions.has(event.code)) return
  event.preventDefault()
  held.add(event.code)
})
window.addEventListener('keyup', (event) => held.delete(event.code))
window.addEventListener('blur', () => held.clear())

app.stage.on('pointerdown', (event) => {
  const { x, y } = event.getLocalPosition(app.stage)
  position = { x, y }
})

app.ticker.add(({ deltaMS }) => {
  let x = 0
  let y = 0
  for (const code of held) {
    const direction = directions.get(code)!
    x += direction.x
    y += direction.y
  }
  const pixels = (180 * deltaMS) / (1000 * (Math.hypot(x, y) || 1))
  position = {
    x: Math.max(12, Math.min(app.screen.width - 12, position.x + x * pixels)),
    y: Math.max(12, Math.min(app.screen.height - 12, position.y + y * pixels)),
  }
  dot.position.set(position.x, position.y)
})
```

[Application](https://pixijs.com/8.x/guides/components/application) · [Scene graph](https://pixijs.com/8.x/guides/concepts/scene-graph) · [Pointer events](https://pixijs.com/8.x/guides/components/events)

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples). Save the shared helper and main script as separate files.
