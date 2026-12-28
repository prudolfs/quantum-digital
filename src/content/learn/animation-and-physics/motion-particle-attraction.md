## Pairwise gravity and orbits

A particle needs a position, velocity, and optionally mass and radius. Newtonian attraction has magnitude `G * massA * massB / distance²` along the line between the bodies. Divide by the receiving body’s mass to obtain acceleration. The source mass remains in that acceleration. Calculate each pair once and accumulate both contributions from the same state snapshot before integrating.

The acceleration grows rapidly at short distances. You can soften the force by replacing the vector scaling denominator `distance³` with `(distance² + softening²) ** 1.5`. Give orbiting bodies tangential velocity. For a small body orbiting a dominant mass without softening, `sqrt(G * mass / distance)` is the circular-orbit speed. In a full simulation, collisions may bounce via [billiard ball physics](/learn/animation-and-physics/motion-billiard-ball-physics), merge bodies, or pass through if particles represent a visual effect.

## Node gardens

A spring-based node garden often links nearby bodies. Choose a rest length, multiply displacement from that length by stiffness, and project the force along the connection. When the distance falls below the rest length, the link repels. Farther away, it attracts. You can fade a drawn line as distance approaches its cutoff. If links are attached to bodies with unequal masses, divide each force by the appropriate mass. Stable link graphs can be represented as pairs of node indices.

<!-- learn:experiment motion-orbit -->

## Example · A small gravity system

Two bodies start with sideways velocity around a large central mass. Recompute the attraction for small substeps and wrap the drawn position when a particle moves beyond the canvas.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Particle = { x: number; y: number; vx: number; vy: number; mass: number }

function gravityStep(particles: Particle[], dt: number): Particle[] {
  const acceleration = particles.map(() => ({ x: 0, y: 0 }))
  const gravity = 480
  const softening = 10
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i]
      const b = particles[j]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const factor = gravity / (dx * dx + dy * dy + softening ** 2) ** 1.5
      acceleration[i].x += dx * factor * b.mass
      acceleration[i].y += dy * factor * b.mass
      acceleration[j].x -= dx * factor * a.mass
      acceleration[j].y -= dy * factor * a.mass
    }
  }
  return particles.map((p, i) => {
    const vx = p.vx + acceleration[i].x * dt
    const vy = p.vy + acceleration[i].y * dt
    return { ...p, x: p.x + vx * dt, y: p.y + vy * dt, vx, vy }
  })
}

const app = await createScene()
const start: Particle[] = [
  { x: 320, y: 180, vx: 0, vy: -0.5, mass: 1600 },
  { x: 415, y: 180, vx: 0, vy: 88, mass: 10 },
  { x: 190, y: 180, vx: 0, vy: -73, mass: 4 },
]
const views = start.map(({ mass }, i) => new Graphics()
  .circle(0, 0, Math.max(5, Math.sqrt(mass) / 2)).fill([0xffcc66, 0x76b7ff, 0x43c6ac][i]))
app.stage.addChild(...views)

let particles = start
app.stage.on('pointerdown', () => { particles = start })
app.ticker.add(({ deltaMS }) => {
  const dt = deltaMS / 1000
  const steps = Math.max(1, Math.ceil(dt * 180))
  for (let i = 0; i < steps; i++) particles = gravityStep(particles, dt / steps)
  particles.forEach(({ x, y }, i) => {
    const width = app.screen.width
    const height = app.screen.height
    views[i].position.set(((x % width) + width) % width, ((y % height) + height) % height)
  })
})
```

The wrap applies to the view. If the physics also takes place on a wraparound world, compute pair distances across the seams as well.

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
