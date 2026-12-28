## Random motion and distribution

For a Brownian-style random walk, add small independent displacements on each axis at every step. Choose a distribution with mean zero so there is no preferred direction. At variable time steps, scale the displacement amplitude by `sqrt(dt)` to keep its variance proportional to elapsed time. To show trails, keep a short history of positions or render the old frame with partial opacity before adding new marks.

Sample x and y independently for a uniform rectangle. For a uniform disk, choose a uniform angle and use radius `R * sqrt(u)` for a uniform random number `u` in `[0, 1)`. The square root accounts for the greater area of outer rings. Using radius `R * u` gives a center-biased sample. For a scalar bias, `u ** power` clusters toward `0` for powers greater than `1` and toward `1` for powers between `0` and `1`.

<!-- learn:experiment motion-distribution -->

## Frames, timers, and clocks

Use the PixiJS ticker to coordinate updates with display frames. A browser timer such as `setInterval` is useful for independent jobs like spawning an object every few seconds, but its callback can arrive late. For motion at a known speed, use elapsed time in your displacement. For scheduled visual playback from an absolute clock, compute phase from `performance.now() - start`. This lets the phase catch up when a tab becomes visible.

A fixed physics step gives collision and spring calculations a consistent time increment. Accumulate frame time, advance the simulation in equal steps while enough time remains, and draw the latest state. Cap the backlog after long pauses. For smoother positions when render and simulation rates differ, keep the previous state and interpolate with the remaining accumulator fraction.

## Equal-mass collisions and sound effects

Elastic equal-mass collisions exchange the velocities along the normal, keeping each body’s tangential component. A shortcut adds `dot(vB - vA, n) * n` to A’s velocity and subtracts it from B’s if they are approaching. Use the same penetration correction as in [billiard ball physics](/learn/animation-and-physics/motion-billiard-ball-physics).

Trigger sound from a collision event or a transition into contact. An overlap checked on every frame can repeat the sound while the bodies are still touching. Browsers generally require a user gesture before starting audio. For a sampled effect, fetch an audio file you can use, decode it once with `AudioContext.decodeAudioData`, and create a fresh buffer-source node for each playback. Use the simulation event to choose when to trigger it and the Web Audio clock to schedule its envelope.

<!-- learn:experiment motion-clock -->

## Example · Fixed-step motion with an impact effect

A puck bounces inside the canvas. Click once to enable a short synthesized impact and reseed the random-walk particles.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Point = { x: number; y: number }

function sampleDisk(center: Point, radius: number): Point {
  const angle = Math.random() * Math.PI * 2
  const distance = radius * Math.sqrt(Math.random())
  return { x: center.x + Math.cos(angle) * distance, y: center.y + Math.sin(angle) * distance }
}

function walk(point: Point, dt: number): Point {
  const scale = 23 * Math.sqrt(dt)
  return {
    x: point.x + (Math.random() * 2 - 1) * scale,
    y: point.y + (Math.random() * 2 - 1) * scale,
  }
}

function impact(audio: AudioContext) {
  const oscillator = audio.createOscillator()
  const envelope = audio.createGain()
  const now = audio.currentTime
  oscillator.frequency.setValueAtTime(190, now)
  oscillator.frequency.exponentialRampToValueAtTime(65, now + 0.09)
  envelope.gain.setValueAtTime(0.0001, now)
  envelope.gain.exponentialRampToValueAtTime(0.12, now + 0.008)
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.11)
  oscillator.connect(envelope).connect(audio.destination)
  oscillator.onended = () => {
    oscillator.disconnect()
    envelope.disconnect()
  }
  oscillator.start(now)
  oscillator.stop(now + 0.12)
}

const app = await createScene()
const field = new Graphics()
const puck = new Graphics().circle(0, 0, 13).fill(0xffcc66)
app.stage.addChild(field, puck)

const seed = () => Array.from({ length: 64 }, () => sampleDisk({ x: 320, y: 180 }, 92))
let particles = seed()
let audio: AudioContext | undefined
let x = 70
let vx = 300
let accumulator = 0
const step = 1 / 120

app.stage.on('pointerdown', () => {
  particles = seed()
  audio ??= new AudioContext()
  void audio.resume().catch(() => { /* Keep animation running if playback is denied. */ })
})

app.ticker.add(({ deltaMS }) => {
  accumulator = Math.min(accumulator + deltaMS / 1000, 0.1)
  let hitWall = false
  while (accumulator >= step) {
    accumulator -= step
    particles = particles.map((point) => walk(point, step))
    x += vx * step
    if (x < 13 || x > app.screen.width - 13) {
      x = Math.max(13, Math.min(app.screen.width - 13, x))
      vx = -vx
      hitWall = true
    }
  }

  if (hitWall && audio?.state === 'running') impact(audio)
  field.clear()
  for (const point of particles) field.circle(point.x, point.y, 3).fill(0x76b7ff)
  puck.position.set(x, 310)
})
```

Change `Math.sqrt(Math.random())` to `Math.random()` and reseed to compare how the two distributions fill the disk.

[PixiJS ticker](https://pixijs.com/8.x/guides/components/ticker) · [Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
