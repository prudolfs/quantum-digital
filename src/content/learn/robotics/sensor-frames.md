## One point, three origins

A range sensor reports a hit **1 m** straight ahead. The controller needs the point on a greenhouse map. First ask where the measurement starts and which way the sensor faces.

The sensor points along the rover’s forward axis. Its origin is **20 cm** ahead of the axle midpoint. The hit is therefore **1.2 m** ahead of that midpoint. The experiment replays the same local reading at different poses. Each pose implies a different point on the map.

<!-- learn:experiment -->

## Rotate the offset with the rover

A **pose** combines position and heading. The rover is at **(2, 1) m** on the map. A heading of **0°** points along positive x. Positive angles turn counterclockwise toward positive y. The body axes are forward and left.

At **90°**, the hit lies **1.2 m** along positive y. Its map coordinates are **(2, 2.2) m**. At **0°**, the same reading lands at **(3.2, 1) m**. Move the mount back to zero and the hit moves **20 cm** closer in either orientation.

```ts
// All distances in metres, heading in radians.
const forward = mountForward + range
const x = roverX + forward * Math.cos(heading)
const y = roverY + forward * Math.sin(heading)
```

## Catch a frame mix-up

Adding the mount offset directly to map x looks correct when the rover faces east. Rotate north and that shortcut puts the sensor east of the chassis. Rotate the whole body-relative displacement first, then add the map position.

This example assumes the sensor is centered and aligned. A sideways or angled installation also needs its lateral offset and mounting angle. Even a perfect transform depends on a good estimate of the rover’s pose.
