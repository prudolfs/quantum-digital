## Perspective and depth

Use a camera at the origin looking along positive z. World x points right and y points down. For a point in front of the camera, `scale = focalLength / z` yields screen coordinates `centerX + x * scale` and `centerY + y * scale`. The equivalent expression `focalLength / (focalLength + z)` uses a world origin one focal length ahead of the camera. In either form, the denominator is camera-space depth. A small positive near plane keeps a division by zero or enormous scaling out of the renderer.

Scale an object’s apparent size as well as its position. Sort separate objects by descending depth to draw farther items first. This painter’s approach handles separated billboards, and can fail for objects with intersecting depth ranges.

## Motion in three dimensions

Add z and its velocity component to the model. Gravity typically still acts only on y. Treat the bounds of a 3D box as three separate intervals, and bounce or wrap along each axis. Apply easing or a spring to each coordinate with the same functions used in 2D. Project only after the simulation has stepped.

A 3D distance is `Math.hypot(dx, dy, dz)`. Compare its square with the squared radius sum for spheres. Use the resulting direction as the normal for a 3D collision response. To rotate around y, you can use `x′ = x cos(a) + z sin(a)` and `z′ = -x sin(a) + z cos(a)`, with y unchanged. Perform rotations around the chosen pivot by translating to and from it.

<!-- learn:experiment motion-depth -->

## Example · Perspective and bouncing in a box

This first software renderer draws camera-facing disks. Their radii shrink with depth. A disk crossing another on screen can pass behind it because drawing order is determined by camera-space z.

```ts
// src/main.ts
export {}

type Ball = {
  x: number; y: number; z: number
  vx: number; vy: number; vz: number
  radius: number; color: string
}

function bounce(position: number, speed: number, low: number, high: number, dt: number) {
  const next = position + speed * dt
  if (next < low) return { position: low, speed: Math.abs(speed) }
  if (next > high) return { position: high, speed: -Math.abs(speed) }
  return { position: next, speed }
}

function update(ball: Ball, dt: number): Ball {
  const x = bounce(ball.x, ball.vx, -145 + ball.radius, 145 - ball.radius, dt)
  const y = bounce(ball.y, ball.vy, -95 + ball.radius, 95 - ball.radius, dt)
  const z = bounce(ball.z, ball.vz, 220 + ball.radius, 690 - ball.radius, dt)
  return { ...ball, x: x.position, y: y.position, z: z.position,
    vx: x.speed, vy: y.speed, vz: z.speed }
}

const canvas = document.createElement('canvas')
canvas.width = 640
canvas.height = 360
canvas.style.cssText = 'display:block;max-width:100%;height:auto'
document.querySelector('#app')!.append(canvas)
const ctx = canvas.getContext('2d')!
const focalLength = 340

let balls: Ball[] = [
  { x: -90, y: -25, z: 280, vx: 90, vy: 52, vz: 68, radius: 25, color: '#76b7ff' },
  { x: 35, y: 50, z: 340, vx: -110, vy: -42, vz: -98, radius: 29, color: '#ffcc66' },
  { x: 110, y: -30, z: 610, vx: 45, vy: 83, vz: 145, radius: 34, color: '#43c6ac' },
]

let previous: number | undefined
function frame(now: number) {
  const dt = Math.min((now - (previous ?? now)) / 1000, 0.05)
  previous = now
  balls = balls.map((ball) => update(ball, dt))
  ctx.fillStyle = '#18202d'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  for (const ball of [...balls].sort((a, b) => b.z - a.z)) {
    if (ball.z <= 20) continue
    const scale = focalLength / ball.z
    ctx.beginPath()
    ctx.arc(canvas.width / 2 + ball.x * scale, canvas.height / 2 + ball.y * scale,
      ball.radius * scale, 0, 2 * Math.PI)
    ctx.fillStyle = ball.color
    ctx.fill()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
```

Try setting all z velocities to zero, then run again with the same positions and a longer focal length. Longer focal length narrows the view and enlarges the projected objects.

[Canvas 2D API](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D) · [Animation frame timing](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)

## Related lessons

- Continue from point projection to a camera with a field of view. [3D transforms and perspective](/learn/animation-and-physics/advanced-3d-transforms-and-perspective)

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples). This Canvas 2D example runs without the PixiJS scene helper.
