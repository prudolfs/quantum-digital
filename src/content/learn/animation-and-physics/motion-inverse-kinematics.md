## Aim, drag, and reach

For a single segment anchored at its base, point it toward the target using `atan2`. For a free segment being dragged by its tip, place the tip at the target, then move the base one segment length back along that direction. Apply the same operation from tip to base to drag a free chain of many segments. The base will move as required.

To reach with a fixed base and many segments, alternate two passes. In a backward pass, place the tip at the target and place each preceding joint at its required distance from its successor. In a forward pass, pin the base again and place each following joint at its required distance from its predecessor. Run the passes until the tip error is small or the iteration budget runs out. This is the FABRIK algorithm. A target farther than the total length warrants a straight chain toward the target. For a held object, draw it at the solved tip and use the last link to determine its orientation.

## Solve two links analytically

For lengths `a` and `b`, a target at distance `d` is reachable when `|a - b| ≤ d ≤ a + b`. Clamp `d` to that interval for unreachable targets. Use the law of cosines on the triangle to find the internal angle at the base. Its cosine is `(a² + d² - b²) / (2 * a * d)`. Add or subtract the result of `acos` from the target direction to select which side the elbow bends. Clamp the cosine against floating-point error and choose a fallback orientation when the target is exactly at the base.

<!-- learn:experiment motion-inverse -->

## Example · Point a two-link arm

Move the pointer to set the target. Click to switch bend direction. The small white marker shows where the solved arm can actually reach.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Point = { x: number; y: number }

function reach(base: Point, target: Point, a: number, b: number, bend: 1 | -1) {
  const dx = target.x - base.x
  const dy = target.y - base.y
  const distance = Math.hypot(dx, dy)
  const direction = distance > 0 ? Math.atan2(dy, dx) : 0
  const clamped = Math.max(Math.abs(a - b), Math.min(a + b, distance))
  const cosine = clamped === 0 ? 0 : (a * a + clamped * clamped - b * b) / (2 * a * clamped)
  const shoulder = direction + bend * Math.acos(Math.max(-1, Math.min(1, cosine)))
  return {
    elbow: { x: base.x + a * Math.cos(shoulder), y: base.y + a * Math.sin(shoulder) },
    tip: {
      x: base.x + clamped * Math.cos(direction),
      y: base.y + clamped * Math.sin(direction),
    },
  }
}

const app = await createScene()
const arm = new Graphics()
app.stage.addChild(arm)
const base = { x: 320, y: 180 }
let target = { x: 450, y: 120 }
let bend: 1 | -1 = 1

app.stage.on('globalpointermove', (event) => {
  const { x, y } = event.getLocalPosition(app.stage)
  target = { x, y }
})
app.stage.on('pointerdown', () => { bend = bend === 1 ? -1 : 1 })

app.ticker.add(() => {
  const { elbow, tip } = reach(base, target, 108, 78, bend)
  arm.clear().moveTo(base.x, base.y).lineTo(elbow.x, elbow.y)
    .stroke({ width: 11, color: 0x76b7ff, cap: 'round' })
  arm.moveTo(elbow.x, elbow.y).lineTo(tip.x, tip.y)
    .stroke({ width: 9, color: 0x43c6ac, cap: 'round' })
  arm.circle(target.x, target.y, 10).stroke({ width: 2, color: 0xffcc66 })
  arm.circle(tip.x, tip.y, 4).fill(0xffffff)
})
```

Try using equal link lengths and placing the target at the base. The elbow has many valid positions in that pose. Preserving its previous angle can make the transition smoother.

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
