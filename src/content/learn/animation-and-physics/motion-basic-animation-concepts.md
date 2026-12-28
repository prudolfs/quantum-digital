## Frames, motion, and state

Animation shows successive images quickly enough for the viewer to perceive movement. A flipbook stores those images in advance. A sprite sheet does the same for an individual character. In both cases the player chooses which stored image to show according to the elapsed time.

A procedural animation computes the next image from rules. For example, a dot moving at `120` pixels per second travels `2` pixels in a `1/60`-second update and `4` pixels in a `1/30`-second update. PixiJS draws the current scene after the update. A synchronous loop that moves the dot a hundred times in one callback still presents only its final position for that frame.

<!-- learn:experiment frame-timing -->

## Predictable and interactive animation

A fixed animation can come from stored frames, interpolated keyframes, or a time-dependent function. Each can give the same result at the same playback time on every run. Dynamic animation can use the pointer, previous simulation state, collisions, or random input. The playback clock still matters, but time alone may no longer determine the scene.

The example below combines these approaches. The dot follows a predictable sine wave. Pressing the canvas changes its amplitude, and the same motion function generates the new trajectory.

## Example · Change a wave while it runs

Use the [shared PixiJS scene](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene).

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

const app = await createScene()
const dot = new Graphics().circle(0, 0, 14).fill(0x43c6ac)
app.stage.addChild(dot)

function positionAt(time: number, amplitude: number) {
  return {
    x: 320 + Math.sin(time * 2) * 200,
    y: 180 + Math.sin(time * 4) * amplitude,
  }
}

let time = 0
let amplitude = 40
app.stage.on('pointerdown', () => {
  amplitude = amplitude === 40 ? 100 : 40
})

app.ticker.add(({ deltaMS }) => {
  time += deltaMS / 1000
  const { x, y } = positionAt(time, amplitude)
  dot.position.set(x, y)
})
```

Try making the x position a linear function of time and wrapping it at the right edge. The wave then moves across the screen at a constant horizontal speed.

## Related lessons

- Copy the shared scene helper before running the wave. [PixiJS and TypeScript for animation](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene)

## Run the examples

Create a scratch project using [Vite’s vanilla TypeScript template](https://vite.dev/guide/).

```sh
npm create vite@latest animation-lab -- --template vanilla-ts
cd animation-lab
npm install
npm install pixi.js@8
npm run dev
```

Save the shared helper from [the PixiJS setup](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene) as `src/scene.ts`. For each lesson, replace `src/main.ts` with its complete example. The Canvas examples work with the same project and need no helper. Each example draws its own shapes or generates its own assets.

Most motion examples use logical pixels, seconds, and radians. Canvas and PixiJS place the origin at the top left by default, with positive y pointing downward. Simulation functions take plain TypeScript data. Rendering and input handlers move that data into and out of PixiJS or Canvas.

[PixiJS v8 documentation](https://pixijs.com/8.x/guides/getting-started/intro)
