## Sample an eased value

A tween maps elapsed time to a value between explicit endpoints. Normalize time to the interval from `0` to `1`, apply an easing function, then interpolate. Ease-in starts slowly. Ease-out finishes slowly. Ease-in-out combines those effects. Some easing functions intentionally go beyond the endpoints. Clamp time before easing so those curves can still overshoot. For angles, decide whether to take the shortest arc or animate the full authored rotation.

## Compose tracks and sequences

Parallel tracks can animate position, rotation, scale, and opacity on the same timeline. Give each segment a start time and duration to express delays or overlap on different tracks. For a sequential track, hold its previous end value during gaps. For two animations that write the same property at once, pick an ownership or blending rule. Keep endpoints and sampling pure so seeking and replay use the same code. A ticker can drive the playback cursor, and a DOM range input can drive it directly while scrubbing. [PixiJS ticker guide](https://pixijs.com/8.x/guides/components/ticker)

An application can attach lifecycle callbacks at the playback boundary. Fire completion on the transition from before the end to at or past it. Cancellation removes the ticker callback or replaces its active command. Start a replacement tween from the current sampled value if the transition should be continuous.

<!-- learn:experiment motion-tween -->

## Example · Scrub or replay a timeline

Press **Play** to replay the sequence. Drag the slider to pause and inspect any frame. Position, scale, rotation, and opacity follow independent tracks.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Ease = (t: number) => number
type Segment = { start: number; duration: number; from: number; to: number; ease: Ease }
const linear: Ease = (t) => t
const smooth: Ease = (t) => t * t * (3 - 2 * t)
const outCubic: Ease = (t) => 1 - (1 - t) ** 3

function trackAt(track: readonly Segment[], seconds: number, initial: number) {
  let value = initial
  for (const segment of track) {
    if (seconds < segment.start) break
    const t = segment.duration === 0 ? 1 : Math.min(1, (seconds - segment.start) / segment.duration)
    value = segment.from + (segment.to - segment.from) * segment.ease(t)
  }
  return value
}

const horizontal: Segment[] = [
  { start: 0, duration: 0.9, from: 80, to: 330, ease: outCubic },
  { start: 1.6, duration: 0.9, from: 330, to: 560, ease: smooth },
]
const scaleTrack: Segment[] = [
  { start: 0.4, duration: 0.65, from: 1, to: 1.8, ease: smooth },
  { start: 1.3, duration: 0.75, from: 1.8, to: 1, ease: outCubic },
]
const rotation: Segment[] = [{ start: 0.25, duration: 1.35, from: 0, to: 2 * Math.PI, ease: smooth }]
const opacity: Segment[] = [{ start: 2.1, duration: 0.7, from: 1, to: 0.25, ease: linear }]

const app = await createScene()
const view = app.stage.addChild(new Graphics().roundRect(-20, -20, 40, 40, 7).fill(0x5eead4))
view.position.y = 180
const play = document.createElement('button')
play.textContent = 'Play'
const scrub = document.createElement('input')
scrub.type = 'range'
scrub.min = '0'
scrub.max = '2.8'
scrub.step = '0.001'
scrub.setAttribute('aria-label', 'Timeline position in seconds')
document.querySelector('#app')!.append(play, scrub)

let time = 0
let playing = false
const end = Number(scrub.max)

function draw(seconds: number) {
  view.position.x = trackAt(horizontal, seconds, 80)
  view.scale.set(trackAt(scaleTrack, seconds, 1))
  view.rotation = trackAt(rotation, seconds, 0)
  view.alpha = trackAt(opacity, seconds, 1)
  scrub.value = String(seconds)
}

scrub.oninput = () => {
  playing = false
  time = Number(scrub.value)
  draw(time)
}
play.onclick = () => {
  time = 0
  playing = true
  draw(time)
}
app.ticker.add(({ deltaMS }) => {
  if (!playing) return
  time = Math.min(end, time + deltaMS / 1000)
  draw(time)
  if (time === end) playing = false
})
draw(time)
```

## Related lessons

- Compare a time-based tween with easing toward a moving target and simulating a spring. [Easing and springing](/learn/animation-and-physics/motion-easing-and-springing)

## Example setup

Use the [advanced practice project and shared scene helper](/learn/animation-and-physics/advanced-collision-detection#run-the-examples). Replace `src/main.ts` with this example.
