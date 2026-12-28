## From joint angles to endpoints

A segment starts at its joint and ends at `start + length * (cos(angle), sin(angle))`. The next segment starts at that endpoint. If angles are relative to parent segments, accumulate them along the chain to get each segment’s world orientation. Changing a parent then moves all joints downstream.

With PixiJS you can nest containers to inherit parent transforms, or calculate the whole pose from an array of angles and draw its joints and segments. The latter makes foot positions available to the simulation without reading back display transforms. In [inverse kinematics](/learn/animation-and-physics/motion-inverse-kinematics), the desired endpoint is the input and the pose is the result.

<!-- learn:experiment motion-forward -->

## Make a walk cycle

Offset two legs by half a cycle. The hip angle swings back and forth. Bend the knee most during the swing phase, when that foot is off the ground. Expose cadence, stride amplitude, and knee bend as parameters. Small changes to the timing are often more convincing than large changes to the joint angles.

To move the body across the ground, record the stance foot’s world position at touchdown. Then adjust the root by the difference between that planted point and the foot position computed from the current pose. When the foot releases, allow root velocity and gravity to carry the character forward until the next touchdown. Wrap the root and any planted contact points by the same amount at a screen boundary. For uneven terrain, use IK to adapt the feet to ground height.

<!-- learn:experiment motion-walk -->

## Example · Two legs driven by phase

Click to toggle cadence. Both legs are evaluated from the same clock. The root shifts vertically so the lower predicted foot meets the floor.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Point = { x: number; y: number }
type Segment = { length: number; angle: number }

function joints(root: Point, segments: Segment[]): Point[] {
  let worldAngle = 0
  const points = [root]
  for (const segment of segments) {
    worldAngle += segment.angle
    const base = points[points.length - 1]
    points.push({
      x: base.x + Math.cos(worldAngle) * segment.length,
      y: base.y + Math.sin(worldAngle) * segment.length,
    })
  }
  return points
}

function leg(phase: number): Point[] {
  return joints({ x: 0, y: 0 }, [
    { length: 60, angle: Math.PI / 2 - 0.46 * Math.cos(phase) },
    { length: 58, angle: 0.06 + 0.85 * Math.max(0, Math.sin(phase)) },
  ])
}

const app = await createScene()
const drawing = new Graphics()
app.stage.addChild(drawing)
let phase = 0
let cadence = 1.15
app.stage.on('pointerdown', () => { cadence = cadence === 1.15 ? 0.65 : 1.15 })

app.ticker.add(({ deltaMS }) => {
  phase += 2 * Math.PI * cadence * deltaMS / 1000
  const legs = [leg(phase + Math.PI), leg(phase)]
  const floor = 280
  const hip = { x: 320, y: floor - Math.max(legs[0][2].y, legs[1][2].y) }

  drawing.clear().moveTo(48, floor).lineTo(592, floor).stroke({ width: 2, color: 0x637185 })
  legs.forEach((points, index) => {
    const color = index === 0 ? 0x4f78a5 : 0x76b7ff
    drawing.moveTo(hip.x, hip.y)
    for (const point of points.slice(1)) drawing.lineTo(hip.x + point.x, hip.y + point.y)
    drawing.stroke({ width: 8, color, cap: 'round', join: 'round' })
    for (const point of points.slice(1)) drawing.circle(hip.x + point.x, hip.y + point.y, 5).fill(color)
  })
  drawing.moveTo(hip.x, hip.y).lineTo(hip.x + 8, hip.y - 52)
    .stroke({ width: 10, color: 0xffcc66, cap: 'round' })
  drawing.circle(hip.x + 8, hip.y - 68, 11).fill(0xffcc66)
})
```

Try making the hip amplitude and knee bend independently adjustable. Watch how the foot path changes when you increase knee bend alone.

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
