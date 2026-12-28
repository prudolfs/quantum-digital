## From a pixel kernel to a fragment shader

A fragment shader runs for each fragment of the geometry being drawn. Scalars, vectors, and matrices hold per-fragment data. Uniforms supply values shared across one draw, such as a center, radius, or animation time. A texture sampler reads the input image. Nearest sampling preserves hard texel edges. Linear sampling interpolates neighbors for smoother warps.

Pixel operations such as a twirl work by inverse mapping. For every output coordinate, compute where to read the input. Rotate the offset from a center by an angle that falls to zero at a chosen radius. Using local coordinates derived from normalized texture coordinates makes the effect follow its object. Compute distances in pixels or correct for aspect ratio to keep the twirl circular.

<!-- learn:experiment motion-kernel -->

## Fills, filters, and blend modes

A shader attached to a mesh can generate a procedural fill directly from its UVs. A filter samples a rendered object or container as a texture before compositing it into the scene. The filter input texture can exceed the object’s active region, so account for frame scale and clamp displaced samples to the valid region. For blend modes that need both source and background colors, use a supported PixiJS blend mode or a compositing pass with both textures available. Keep premultiplied alpha consistent with the renderer.

The example uses PixiJS’s default filter vertex shader and provides a WebGL fragment shader. Both stages use high precision for their shared uniforms. To support WebGPU as well, supply a corresponding WGSL program with matching resources. [PixiJS filters guide](https://pixijs.com/8.x/guides/components/filters)

<!-- learn:experiment motion-twirl -->

## Example · Animate a local twirl

Move the pointer over the image to set the twirl center. Click to pause or resume animation. The input artwork is generated in the browser.

```ts
// src/main.ts
import { defaultFilterVert, Filter, Sprite, Texture } from 'pixi.js'
import { createScene } from './scene'

const app = await createScene(640, 360, 'webgl')
const size = 300
const canvas = document.createElement('canvas')
canvas.width = canvas.height = size
const ctx = canvas.getContext('2d')!
for (let row = 0; row < 12; row++) {
  for (let col = 0; col < 12; col++) {
    ctx.fillStyle = `hsl(${(row * 24 + col * 16) % 360} 75% ${(row + col) % 2 ? 68 : 40}%)`
    ctx.fillRect(col * 25, row * 25, 25, 25)
  }
}
const sprite = app.stage.addChild(new Sprite(Texture.from(canvas)))
sprite.position.set(170, 30)
const center = new Float32Array([0.5, 0.5])

const twirl = Filter.from({
  gl: {
    vertex: defaultFilterVert,
    preferredFragmentPrecision: 'highp',
    fragment: `
      in vec2 vTextureCoord;
      out vec4 finalColor;
      uniform sampler2D uTexture;
      uniform vec4 uInputSize;
      uniform vec4 uInputClamp;
      uniform vec4 uOutputFrame;
      uniform vec2 uCenter;
      uniform float uStrength;

      void main() {
        vec2 activeUV = uOutputFrame.zw * uInputSize.zw;
        vec2 center = uCenter * activeUV;
        vec2 offset = (vTextureCoord - center) * uInputSize.xy;
        float falloff = max(0.0, 1.0 - length(offset) / 115.0);
        float angle = uStrength * falloff * falloff;
        float s = sin(angle);
        float c = cos(angle);
        vec2 rotated = vec2(c * offset.x - s * offset.y, s * offset.x + c * offset.y);
        vec2 uv = clamp(center + rotated * uInputSize.zw, uInputClamp.xy, uInputClamp.zw);
        finalColor = texture(uTexture, uv);
      }
    `,
  },
  resources: {
    twirlUniforms: {
      uCenter: { value: center, type: 'vec2<f32>' },
      uStrength: { value: 3, type: 'f32' },
    },
  },
})
sprite.filters = [twirl]

let elapsed = 0
let playing = true
const clamp01 = (value: number) => Math.max(0, Math.min(1, value))
app.stage.on('pointermove', (event) => {
  const { x, y } = event.getLocalPosition(sprite)
  center[0] = clamp01(x / size)
  center[1] = clamp01(y / size)
})
app.stage.on('pointerdown', () => { playing = !playing })
app.ticker.add(({ deltaMS }) => {
  if (playing) elapsed += deltaMS / 1000
  twirl.resources.twirlUniforms!.uniforms.uStrength = 3 + 2 * Math.sin(elapsed * 2)
})
```

## Related lessons

- Review texture coordinates before changing where a shader samples. [Drawing paths and textured meshes](/learn/animation-and-physics/advanced-drawing-paths-and-meshes)

## Example setup

Use the [advanced practice project and shared scene helper](/learn/animation-and-physics/advanced-collision-detection#run-the-examples). Replace `src/main.ts` with this example.
