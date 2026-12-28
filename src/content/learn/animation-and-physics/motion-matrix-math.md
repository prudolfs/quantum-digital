## Matrices for animation

A matrix is a grid of numbers. To add matrices of the same dimensions, add corresponding entries. For multiplication, take dot products of rows from the left matrix with columns from the right one. The inner dimensions must agree, and switching the order can change the result.

For 2D affine transforms, PixiJS stores six values in a `Matrix`. Applied to a point, they give `x′ = a*x + c*y + tx` and `y′ = b*x + d*y + ty`. In homogeneous coordinates, the implied third row is `[0, 0, 1]`. Scale uses the diagonal of the linear part. Rotation by angle `θ` places `cos(θ)` at a and d, `sin(θ)` at b, and `-sin(θ)` at c. Shear mixes x and y through b or c.

## Compose, apply, and invert

Treat points as column vectors. In `translation * rotation * scale * point`, the scale applies first, then the rotation, then the translation. A point’s translation terms apply once. A direction vector uses the linear part alone. A PixiJS container’s world transform composes the transforms of its parents with its local transform.

The determinant of the linear part is `a*d - b*c`. A determinant of zero means the transform has no inverse. For an invertible transform, `Matrix.applyInverse` maps a transformed point back to its original space. To convert a pointer into the local coordinates of a display object, `view.toLocal(point)` accounts for the scene graph.

<!-- learn:experiment motion-matrix -->

## Example · Rotate a scaled grid around a moving pivot

The two shapes get transforms from the same functions. In one, scale happens before rotation. In the other, rotation happens before scale. Watch how the shapes differ as they turn.

```ts
// src/main.ts
import { Graphics, Matrix } from 'pixi.js'
import { createScene } from './scene'

type Affine = { a: number; b: number; c: number; d: number; tx: number; ty: number }

function multiply(left: Affine, right: Affine): Affine {
  return {
    a: left.a * right.a + left.c * right.b,
    b: left.b * right.a + left.d * right.b,
    c: left.a * right.c + left.c * right.d,
    d: left.b * right.c + left.d * right.d,
    tx: left.a * right.tx + left.c * right.ty + left.tx,
    ty: left.b * right.tx + left.d * right.ty + left.ty,
  }
}

const translate = (tx: number, ty: number): Affine => ({ a: 1, b: 0, c: 0, d: 1, tx, ty })
const scale = (x: number, y: number): Affine => ({ a: x, b: 0, c: 0, d: y, tx: 0, ty: 0 })

function rotate(angle: number): Affine {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return { a: cos, b: sin, c: -sin, d: cos, tx: 0, ty: 0 }
}

function drawGrid(color: number) {
  return new Graphics().rect(-42, -42, 84, 84).stroke({ width: 3, color })
    .moveTo(-42, 0).lineTo(42, 0).moveTo(0, -42).lineTo(0, 42).stroke({ width: 2, color })
    .circle(32, 0, 5).fill(color)
}

const app = await createScene()
const left = drawGrid(0x76b7ff)
const right = drawGrid(0xffcc66)
app.stage.addChild(left, right)

const stretch = scale(1.7, 0.72)
const matrix = new Matrix()
let time = 0

app.ticker.add(({ deltaMS }) => {
  time += deltaMS / 1000
  const rotation = rotate(time)
  const y = 180 + 25 * Math.sin(time * 2)
  const transforms = [
    multiply(translate(170, y), multiply(rotation, stretch)),
    multiply(translate(470, y), multiply(stretch, rotation)),
  ]
  for (const [index, view] of [left, right].entries()) {
    const { a, b, c, d, tx, ty } = transforms[index]
    view.setFromMatrix(matrix.set(a, b, c, d, tx, ty))
  }
})
```

[PixiJS math guide](https://pixijs.com/8.x/guides/components/math)

## Related lessons

- Connect the order of transforms to the camera example. [3D transforms and perspective](/learn/animation-and-physics/advanced-3d-transforms-and-perspective)

## Example setup

Use the [foundation practice project](/learn/animation-and-physics/motion-basic-animation-concepts#run-the-examples) and the [shared PixiJS scene helper](/learn/animation-and-physics/motion-pixijs-and-typescript#shared-pixijs-scene). Replace `src/main.ts` with this example.
