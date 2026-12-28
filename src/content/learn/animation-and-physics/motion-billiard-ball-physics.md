## Mass, momentum, and elasticity

Momentum is the vector `mass * velocity`. In an isolated collision, total momentum before and after the impact is equal. A perfectly elastic impact also preserves kinetic energy, `0.5 * mass * speed²`. A restitution coefficient from `0` to `1` controls the relative normal speed after the collision.

For equal masses on a line and restitution `1`, the bodies exchange velocities. In two dimensions, work along the line between the centers. The normal components exchange for equal masses, while each ball keeps its tangential component.

## Resolve a pair

Use the unit normal `n` from A to B and relative velocity `vB - vA`. With their dot product `vn`, a negative value means the pair is approaching. The impulse magnitude is `j = -(1 + e) * vn / (invMassA + invMassB)`. Subtract `j * n * invMassA` from A’s velocity and add `j * n * invMassB` to B’s velocity. Greater mass means smaller velocity change. An immovable object has inverse mass zero.

Correct penetration separately, moving each body by a share proportional to inverse mass. Skip the impulse for an already separating pair to prevent repeated rebounds. In a dense cluster, several solver passes help resolve contacts that previous corrections may have moved. Use a smaller simulation step or swept tests for fast balls.

<!-- learn:experiment motion-billiards -->

## Example · An impulse table

Click the table to shoot the yellow ball toward the pointer. The larger ball has more mass and responds less to the same impulse.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Ball = { x: number; y: number; vx: number; vy: number; r: number; mass: number }

function collide(a: Ball, b: Ball, restitution: number): [Ball, Ball] {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const distance = Math.hypot(dx, dy)
  const overlap = a.r + b.r - distance
  if (overlap <= 0) return [a, b]

  const nx = distance > 0 ? dx / distance : 1
  const ny = distance > 0 ? dy / distance : 0
  const inverseA = 1 / a.mass
  const inverseB = 1 / b.mass
  const inverseSum = inverseA + inverseB
  const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
  const impulse = -(1 + restitution) * Math.min(speed, 0) / inverseSum
  const correction = overlap / inverseSum
  return [
    { ...a, x: a.x - nx * correction * inverseA, y: a.y - ny * correction * inverseA,
      vx: a.vx - nx * impulse * inverseA, vy: a.vy - ny * impulse * inverseA },
    { ...b, x: b.x + nx * correction * inverseB, y: b.y + ny * correction * inverseB,
      vx: b.vx + nx * impulse * inverseB, vy: b.vy + ny * impulse * inverseB },
  ]
}

function move(ball: Ball, dt: number, width: number, height: number): Ball {
  const x = ball.x + ball.vx * dt
  const y = ball.y + ball.vy * dt
  const nextX = Math.max(ball.r, Math.min(width - ball.r, x))
  const nextY = Math.max(ball.r, Math.min(height - ball.r, y))
  return {
    ...ball,
    x: nextX,
    y: nextY,
    vx: x === nextX ? ball.vx : -ball.vx,
    vy: y === nextY ? ball.vy : -ball.vy,
  }
}

const app = await createScene()
let balls: Ball[] = [
  { x: 125, y: 180, vx: 240, vy: 0, r: 16, mass: 1 },
  { x: 340, y: 180, vx: 0, vy: 0, r: 16, mass: 1 },
  { x: 450, y: 215, vx: 0, vy: 0, r: 27, mass: 2.85 },
]
const views = balls.map(({ r }, i) => new Graphics().circle(0, 0, r)
  .fill([0xffcc66, 0x76b7ff, 0x43c6ac][i]))
app.stage.addChild(...views)

app.stage.on('pointerdown', (event) => {
  const point = event.getLocalPosition(app.stage)
  const angle = Math.atan2(point.y - balls[0].y, point.x - balls[0].x)
  balls[0] = { ...balls[0], vx: 430 * Math.cos(angle), vy: 430 * Math.sin(angle) }
})

app.ticker.add(({ deltaMS }) => {
  const dt = deltaMS / 1000
  const substeps = Math.max(1, Math.ceil(dt * 180))
  for (let step = 0; step < substeps; step++) {
    balls = balls.map((ball) => move(ball, dt / substeps, app.screen.width, app.screen.height))
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const [a, b] = collide(balls[i], balls[j], 1)
        balls[i] = a
        balls[j] = b
      }
    }
  }
  balls.forEach(({ x, y }, i) => views[i].position.set(x, y))
})
```

Set the masses equal and line up the shots to isolate the one-dimensional exchange. Then compare a glancing impact with restitution `1` and `0.6`.

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
