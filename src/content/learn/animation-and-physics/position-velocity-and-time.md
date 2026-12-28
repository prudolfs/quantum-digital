## Position, velocity, and acceleration

Position is measured in pixels, velocity in pixels per second, and acceleration in pixels per second squared. On a single axis, the sign gives the direction. On two axes, store each component and add vector quantities component by component. A velocity of `{ x: 60, y: 80 }` has speed `Math.hypot(60, 80)`, or `100` pixels per second.

To aim a velocity toward a point, take `atan2(target.y - y, target.x - x)` and multiply its cosine and sine by your chosen speed. This makes a constant-speed follower. Stop at the target when the remaining distance is shorter than one step. The same projection turns thrust into horizontal and vertical acceleration. Angular velocity in the strict sense is the rate of change of the orientation, in radians per second.

Update velocity with `v += a * dt`, then position with `p += v * dt`. This is semi-implicit Euler integration. Gravity near the ground is a constant downward acceleration, so add it to `ay` even when the object’s current velocity points up. With constant acceleration, `p += oldV * dt + 0.5 * a * dt * dt` gives the exact displacement over that step.

<!-- learn:experiment -->

## Example · Steer a ship with thrust

The experiment starts with the ship coasting right at `60 px/s`. Aim a short burst straight up. Does the ship travel where its nose points?

<!-- learn:experiment ship-thrust -->

The full example below starts at rest. Use Left and Right to turn and Up to accelerate. The ship keeps its velocity when you release Up. The ship is drawn facing right, in the same direction as a zero-radian heading.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Ship = { x: number; y: number; vx: number; vy: number; angle: number }
type Controls = { turn: number; thrust: boolean }

function wrap(value: number, span: number) {
  return ((value % span) + span) % span
}

function stepShip(ship: Ship, controls: Controls, dt: number, width: number, height: number): Ship {
  const angle = ship.angle + controls.turn * 3 * dt
  const thrust = controls.thrust ? 180 : 0
  const vx = ship.vx + Math.cos(angle) * thrust * dt
  const vy = ship.vy + Math.sin(angle) * thrust * dt
  return {
    x: wrap(ship.x + vx * dt, width),
    y: wrap(ship.y + vy * dt, height),
    vx,
    vy,
    angle,
  }
}

const app = await createScene()
const shipView = new Graphics().poly([18, 0, -13, -11, -7, 0, -13, 11]).fill(0xffffff)
const exhaust = new Graphics().poly([-9, -4, -23, 0, -9, 4]).fill(0xff9f43)
app.stage.addChild(exhaust, shipView)

const keys = new Set<string>()
const controlKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp']
window.addEventListener('keydown', (event) => {
  if (!controlKeys.includes(event.code)) return
  event.preventDefault()
  keys.add(event.code)
})
window.addEventListener('keyup', (event) => keys.delete(event.code))
window.addEventListener('blur', () => keys.clear())

let ship: Ship = { x: 320, y: 180, vx: 0, vy: 0, angle: 0 }
app.ticker.add(({ deltaMS }) => {
  const thrust = keys.has('ArrowUp')
  const turn = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))
  ship = stepShip(ship, { turn, thrust }, deltaMS / 1000, app.screen.width, app.screen.height)
  shipView.position.set(ship.x, ship.y)
  exhaust.position.copyFrom(shipView.position)
  exhaust.rotation = shipView.rotation = ship.angle
  exhaust.visible = thrust
})
```

Try adding `90` pixels per second squared to `vy` as a downward acceleration. The ship will need to point upward and thrust to climb.

## Resolve the velocity into two components

For the vector in this lesson, positive x points right and positive y points down. Its speed is the length of the diagonal formed by its horizontal and vertical components.

| Component | Direction | Magnitude |
| --- | --- | --- |
| Horizontal | Right | 60 px/s |
| Vertical | Down | 80 px/s |
| Resultant | Down and right | 100 px/s |

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
