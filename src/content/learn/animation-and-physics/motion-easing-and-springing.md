## Move a fraction of the remaining distance

With proportional easing, `error = target - value` and `value += error * fraction`. Use `fraction = 1 - Math.exp(-rate * dt)` for a response that has the same timing at different update rates. For a fixed target, snap to it when the error falls below a small tolerance. For a moving target, keep updating each frame. This kind of easing has no fixed completion time unless you set a tolerance or deadline.

Apply the same update to opacity, position, or color channels independently. For angles, wrap the difference into `[-π, π]` before easing so the rotation takes the shortest path. For a duration-based tween, normalize elapsed time to a progress value in `[0, 1]`, apply a curve such as `t * t * (3 - 2 * t)`, then interpolate between fixed endpoints.

## Springs, offsets, and chains

A spring uses the gap as acceleration and keeps velocity across updates. For a unit mass, `a = stiffness * (target - position) - damping * velocity`. Low damping lets the spring overshoot and oscillate. Critical damping in the continuous model is `2 * sqrt(stiffness)` for unit mass. Large stiffness needs smaller integration steps. To stop a spring completely, check both speed and positional error.

For a chain, give each node a target such as its predecessor’s position with an offset. For genuine two-way springs, compute every link’s force using `(distance - restLength)` along the link, then apply equal and opposite forces before integrating any node. Multiple anchors can contribute to one node by summing their forces. A spring with a target offset keeps a preferred displacement. A spring with a rest length keeps a preferred distance in any direction.

<!-- learn:experiment motion-spring -->

## Example · Easing and a spring chain

Move the pointer. The yellow dot eases toward it and the blue chain follows with inertia.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Point = { x: number; y: number }
type Node = Point & { vx: number; vy: number }

function ease(point: Point, target: Point, rate: number, dt: number): Point {
  const fraction = 1 - Math.exp(-rate * dt)
  return {
    x: point.x + (target.x - point.x) * fraction,
    y: point.y + (target.y - point.y) * fraction,
  }
}

function spring(node: Node, target: Point, dt: number): Node {
  const vx = node.vx + (90 * (target.x - node.x) - 10 * node.vx) * dt
  const vy = node.vy + (90 * (target.y - node.y) - 10 * node.vy) * dt
  return { x: node.x + vx * dt, y: node.y + vy * dt, vx, vy }
}

const app = await createScene()
const chain = new Graphics()
const marker = new Graphics().circle(0, 0, 10).fill(0xffcc66)
app.stage.addChild(chain, marker)

let target = { x: 320, y: 120 }
let eased = target
let nodes: Node[] = Array.from({ length: 5 }, (_, i) => ({
  x: 320, y: 150 + 30 * i, vx: 0, vy: 0,
}))
app.stage.on('globalpointermove', (event) => {
  const { x, y } = event.getLocalPosition(app.stage)
  target = { x, y: Math.min(y, 200) }
})

app.ticker.add(({ deltaMS }) => {
  const dt = deltaMS / 1000
  eased = ease(eased, target, 8, dt)
  const steps = Math.max(1, Math.ceil(dt * 120))
  for (let i = 0; i < steps; i++) {
    nodes = nodes.map((node, index, before) => {
      const anchor = before[index - 1] ?? eased
      return spring(node, { x: anchor.x, y: anchor.y + 28 }, dt / steps)
    })
  }
  marker.position.set(eased.x, eased.y)
  chain.clear().moveTo(eased.x, eased.y)
  for (const node of nodes) chain.lineTo(node.x, node.y)
  chain.stroke({ width: 3, color: 0x76b7ff })
  for (const node of nodes) chain.circle(node.x, node.y, 6).fill(0x76b7ff)
})
```

Increase the damping to see how quickly the oscillations disappear. Add two targets with different stiffness values and compare where the node settles when both targets are still.

## Related lessons

- Review velocity and acceleration before stepping a spring. [Velocity and acceleration](/learn/animation-and-physics/position-velocity-and-time)

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
