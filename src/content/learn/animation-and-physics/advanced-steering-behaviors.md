## Desired velocity and steering

Keep position and velocity in plain records. A behavior proposes a desired velocity. Subtract the current velocity and divide by a response time to get the acceleration needed to reach it. Clamp the acceleration and speed, then integrate them on the ticker. A sprite can face its direction of travel using `atan2(vy, vx)`.

Seek aims toward a target at full speed. Flee reverses that direction. Arrive scales the speed down inside a slowing radius. Pursue seeks a predicted position `target.position + target.velocity × leadTime`, and evade flees it. Cap the lead time to avoid excessive prediction. Wander perturbs a persistent heading at each simulation step and seeks a point on a small circle ahead. Pass the heading and a random sample into the behavior so that a seeded simulation can replay it.

## Obstacles, paths, and flocks

Project a nearby obstacle’s center onto the vehicle’s forward direction. If the projection is within the look-ahead distance and the lateral distance is shorter than the combined radii, steer away laterally. Prioritize that acceleration when a collision is imminent. Follow a polyline by keeping an index into its waypoints. Advance inside a waypoint radius or once the vehicle passes it along the segment. Arrive at the final waypoint.

Flocking combines separation from close neighbors, alignment with their mean velocity, and cohesion toward their mean position. Compute all three from the same frame’s snapshot. The [collision grid](/learn/animation-and-physics/advanced-collision-detection#broad-phase-for-many-objects) can speed up neighbor searches in larger scenes.

<!-- learn:experiment motion-steering -->

## Example · A flock follows the pointer

Move the pointer to guide the flock. Try increasing the separation weight and watch the group spread out.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Vec = { x: number; y: number }
type Agent = { position: Vec; velocity: Vec }

const zero = { x: 0, y: 0 }
const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y })
const sub = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y })
const scale = (v: Vec, k: number): Vec => ({ x: v.x * k, y: v.y * k })
const length = (v: Vec) => Math.hypot(v.x, v.y)
const unit = (v: Vec) => scale(v, 1 / (length(v) || 1))
const limit = (v: Vec, cap: number) => scale(v, Math.min(1, cap / (length(v) || 1)))
const mean = (vectors: Vec[]) => scale(vectors.reduce(add, zero), 1 / vectors.length)

const maxSpeed = 105
const maxAcceleration = 300

function arrive(agent: Agent, target: Vec, radius: number) {
  const offset = sub(target, agent.position)
  const speed = maxSpeed * Math.min(1, length(offset) / radius)
  return scale(sub(scale(unit(offset), speed), agent.velocity), 4)
}

function flock(agent: Agent, agents: readonly Agent[], target: Vec) {
  const nearby = agents
    .filter((other) => other !== agent)
    .map((other) => ({ other, offset: sub(agent.position, other.position) }))
    .map((entry) => ({ ...entry, distance: length(entry.offset) }))
    .filter(({ distance }) => distance < 68)
  const goal = arrive(agent, target, 65)
  if (nearby.length === 0) return goal

  const separation = nearby.reduce((force, { offset, distance }) => {
    return add(force, scale(unit(offset), Math.max(0, 1 - distance / 30)))
  }, zero)
  const alignment = sub(mean(nearby.map(({ other }) => other.velocity)), agent.velocity)
  const cohesion = sub(mean(nearby.map(({ other }) => other.position)), agent.position)
  return add(goal, add(scale(separation, 420), add(scale(alignment, 1.4), scale(cohesion, 1.2))))
}

function advance(agent: Agent, force: Vec, dt: number): Agent {
  const velocity = limit(add(agent.velocity, scale(limit(force, maxAcceleration), dt)), maxSpeed)
  return { position: add(agent.position, scale(velocity, dt)), velocity }
}

const app = await createScene()
let target: Vec = { x: 435, y: 185 }
app.stage.on('pointermove', ({ global }) => { target = { x: global.x, y: global.y } })
let agents: Agent[] = Array.from({ length: 28 }, (_, i) => ({
  position: { x: 95 + (i % 7) * 22, y: 120 + Math.floor(i / 7) * 24 },
  velocity: { x: 35, y: 0 },
}))
const views = agents.map(() => app.stage.addChild(
  new Graphics().poly([11, 0, -7, -5, -4, 0, -7, 5]).fill(0x5eead4),
))
const goal = app.stage.addChild(new Graphics().circle(0, 0, 5).fill(0xfbbf24))

app.ticker.add(({ deltaMS }) => {
  const dt = Math.min(deltaMS / 1000, 1 / 30)
  agents = agents.map((agent) => advance(agent, flock(agent, agents, target), dt))
  agents.forEach(({ position, velocity }, i) => {
    const view = views[i]!
    view.position.set(position.x, position.y)
    if (length(velocity) > 0.1) view.rotation = Math.atan2(velocity.y, velocity.x)
  })
  goal.position.set(target.x, target.y)
})
```

## Related lessons

- Review headings and directions before combining steering forces. [Trigonometry for animation](/learn/animation-and-physics/motion-trigonometry)

## Example setup

Use the [advanced practice project and shared scene helper](/learn/animation-and-physics/advanced-collision-detection#run-the-examples). Replace `src/main.ts` with this example.
