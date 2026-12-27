## One object, two clocks

Suppose a marker starts at position 0, moving right at 20 units per second. Its velocity increases by 20 units per second every second. If we give it two seconds, how far should it travel? Would drawing twice as many frames change the answer?

Position says where the marker is. Velocity says how fast its position is changing. Acceleration says how fast its velocity is changing. The missing input is the time between updates, often written as `dt`.

## Change the frame rate and predict the outcome

Start at **60 FPS** and play both tracks. They should agree. Then switch to **30 FPS** or **120 FPS**. Each run still lasts two simulated seconds. Before you play it, predict which marker will go farther at the higher rate. You can also step one simulated frame at a time. Set acceleration to zero to isolate the effect of velocity.

<!-- learn:experiment -->

## Where the frame-based update goes wrong

Both tracks call the same update. The frame-based track assumes every frame is `1 / 60` seconds. Over two seconds at 30 FPS it receives only 60 frames. Its update therefore advances the model by one second, and the marker travels 30 units. At 120 FPS, it receives 240 frames and advances the model by four seconds, traveling 240 units. The displayed velocity is the value inside each model, in units per second of that model's time.

The elapsed-time track uses the selected rate to get each frame's duration. After two seconds, its position is 80 units and its velocity is 60 units per second at all three rates. With the default acceleration, those 80 units come from two terms:

- The starting velocity contributes `20 × 2 = 40` units.
- The acceleration contributes `½ × 20 × 2² = 40` units.

The simulated frame rates belong to the exercise. Your browser can paint the snapshots at whatever rate your display supports.

## Put the units into TypeScript

For constant acceleration during a step, use the velocity at the beginning of that step. The extra position term accounts for the velocity changing during the interval.

```ts
type Motion = { position: number; velocity: number }

function advance(state: Motion, acceleration: number, dt: number): Motion {
  return {
    position:
      state.position + state.velocity * dt + 0.5 * acceleration * dt ** 2,
    velocity: state.velocity + acceleration * dt,
  }
}

function run(fps: number, frameBased: boolean, acceleration = 20) {
  let state: Motion = { position: 0, velocity: 20 }
  const dt = frameBased ? 1 / 60 : 1 / fps

  for (let frame = 0; frame < 2 * fps; frame++) {
    state = advance(state, acceleration, dt)
  }
  return state
}

console.log(run(30, true)) // position ≈ 30, velocity ≈ 40
console.log(run(30, false)) // position ≈ 80, velocity ≈ 60
console.log(run(120, true)) // position ≈ 240, velocity ≈ 100
```

Multiplying velocity by seconds gives displacement. The acceleration term also gives displacement because seconds squared cancel its units. If you have timestamps from a real animation, subtract the previous timestamp from the current one and convert milliseconds to seconds before calling `advance`.

This motion has an exact update because acceleration is constant. A spring or collision can change acceleration during a step. Those motions introduce a new question about how often to advance the simulation, even when the display paints at a different rate.

## Further reading

- Keith Peters, _Foundation ActionScript 3.0 Animation: Making Things Move!_
- [MDN: requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)
- [PixiJS: Application](https://pixijs.com/8.x/guides/components/application)
