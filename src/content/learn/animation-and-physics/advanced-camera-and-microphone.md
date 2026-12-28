## Turn audio into a control signal

Request a microphone from a button handler and connect its stream to a Web Audio `AnalyserNode`. For time-domain data, root mean square (RMS) measures recent signal level. Smooth it with a time-dependent coefficient such as `1 - exp(-dt / timeConstant)`. For an activity event, use separate thresholds to switch on and off. Convert the level into lift, scale, or another control after calibrating to the ambient noise. [MDN AnalyserNode](https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode)

<!-- learn:experiment motion-sound -->

## Sample camera frames

Feed a stream into a muted, inline video element. For an efficient preview, use a video texture. For analysis, draw downsampled frames into a Canvas 2D context and read their RGBA bytes. Mirroring the preview means mirroring the tracked coordinates too. The example mirrors at the sampling step, so preview and tracking already agree.

Average the locations of pixels near a target color to track an object. A more robust detector uses a region of interest and separates hue from brightness. For motion, compare each frame’s luminance against a previous frame. For edges, obtain a gradient by differencing adjacent luminance values, or apply a Sobel kernel to reduce sensitivity to isolated noise. If you sample more often than the camera updates, use `requestVideoFrameCallback()` to process each new frame once. [MDN video frame callback](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback)

<!-- learn:experiment motion-tracker -->

## Example · Sound meter and color tracker

Start either input independently. Hold a saturated red object in the camera view to see a marker follow its center. Speak to move the sound meter. The buttons stop their own streams and report permission or device errors. [MDN getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

```ts
// src/main.ts
import { Graphics, Sprite, Texture } from 'pixi.js'
import { createScene } from './scene'

function rms(samples: Float32Array) {
  return Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length)
}

function redCenter(frame: ImageData) {
  let count = 0
  let x = 0
  let y = 0
  for (let i = 0; i < frame.width * frame.height; i++) {
    const [r, g, b] = [frame.data[4 * i]!, frame.data[4 * i + 1]!, frame.data[4 * i + 2]!]
    if (r > 110 && r > 1.5 * Math.max(g, b)) {
      count++
      x += i % frame.width
      y += Math.floor(i / frame.width)
    }
  }
  return count >= 12 ? { x: x / count, y: y / count } : null
}

type Stop = () => void

function addToggle(label: string, start: () => Promise<Stop>) {
  const button = document.createElement('button')
  const status = document.createElement('span')
  let stop: Stop | undefined
  button.textContent = `Start ${label}`
  status.setAttribute('role', 'status')
  document.querySelector('#app')!.append(button, status)

  button.onclick = async () => {
    button.disabled = true
    status.textContent = ''
    try {
      if (stop) {
        stop()
        stop = undefined
      } else {
        stop = await start()
      }
      button.textContent = `${stop ? 'Stop' : 'Start'} ${label}`
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : String(error)
    } finally {
      button.disabled = false
    }
  }

  window.addEventListener('pagehide', () => {
    stop?.()
    stop = undefined
    button.textContent = `Start ${label}`
  })
}

const app = await createScene()
const sample = document.createElement('canvas')
sample.width = 160
sample.height = 120
const ctx = sample.getContext('2d', { willReadFrequently: true })!
const preview = app.stage.addChild(new Sprite(Texture.from(sample)))
preview.position.set(80, 16)
preview.scale.set(2.5)
const marker = app.stage.addChild(new Graphics().circle(0, 0, 10).stroke({ width: 3, color: 0x5eead4 }))
marker.visible = false
const meter = app.stage.addChild(new Graphics())

addToggle('camera', async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ video: true })
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.srcObject = stream
  const stop = () => {
    app.ticker.remove(sampleFrame)
    stream.getTracks().forEach((track) => track.stop())
    video.srcObject = null
    preview.visible = marker.visible = false
  }
  function sampleFrame() {
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return
    ctx.setTransform(-1, 0, 0, 1, sample.width, 0)
    ctx.drawImage(video, 0, 0, sample.width, sample.height)
    preview.texture.source.update()
    const center = redCenter(ctx.getImageData(0, 0, sample.width, sample.height))
    marker.visible = center !== null
    if (center) marker.position.set(80 + center.x * 2.5, 16 + center.y * 2.5)
  }
  try {
    await video.play()
    preview.visible = true
    app.ticker.add(sampleFrame)
    return stop
  } catch (error) {
    stop()
    throw error
  }
})
preview.visible = false

addToggle('microphone', async () => {
  const audio = new AudioContext()
  let stream: MediaStream | undefined
  try {
    await audio.resume()
    stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const source = audio.createMediaStreamSource(stream)
    const analyser = audio.createAnalyser()
    source.connect(analyser)
    const samples = new Float32Array(analyser.fftSize)
    let level = 0
    const update = ({ deltaMS }: { deltaMS: number }) => {
      analyser.getFloatTimeDomainData(samples)
      level += (rms(samples) - level) * (1 - Math.exp(-deltaMS / 90))
      meter.clear().rect(80, 330, 400, 12).fill(0x41546a)
      meter.rect(80, 330, 400 * Math.min(1, level * 4), 12).fill(0xfbbf24)
    }
    app.ticker.add(update)
    return () => {
      app.ticker.remove(update)
      source.disconnect()
      stream?.getTracks().forEach((track) => track.stop())
      void audio.close()
      meter.clear()
    }
  } catch (error) {
    stream?.getTracks().forEach((track) => track.stop())
    void audio.close()
    throw error
  }
})
```

## Example setup

Use the [advanced practice project and shared scene helper](/learn/animation-and-physics/advanced-collision-detection#run-the-examples). Replace `src/main.ts` with this example.
