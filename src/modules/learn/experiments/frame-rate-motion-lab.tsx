import { useEffect, useMemo, useRef, useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LabSelect } from './lab-select'
import { buildMotionRun } from './motion-model'
import { MotionPixi } from './motion-pixi'
import { MotionTracks } from './motion-tracks'

const frameRates = [30, 60, 120].map((rate) => ({
  label: `${rate} FPS`,
  value: String(rate),
}))
const accelerations = [0, 10, 20].map((amount) => ({
  label: `${amount} units/s²`,
  value: String(amount),
}))

export default function FrameRateMotionLab() {
  const hydrated = useHydrated()
  const stage = useRef<HTMLElement>(null)
  const [fps, setFps] = useState('60')
  const [acceleration, setAcceleration] = useState('20')
  const [frame, setFrame] = useState(0)
  const [startFrame, setStartFrame] = useState<number | null>(null)
  const [canvasReady, setCanvasReady] = useState(false)
  const rate = Number(fps)
  const frames = useMemo(
    () => buildMotionRun(rate, Number(acceleration)),
    [rate, acceleration],
  )
  const last = frames.length - 1
  const playing = startFrame !== null
  const sample = frames[frame]
  const readout = frames[playing ? frame - (frame % (rate / 10)) : frame]

  useEffect(() => {
    const element = stage.current
    const origin = startFrame
    if (origin === null || !element) return
    const started = performance.now()
    const pause = () => setStartFrame(null)
    let request = 0

    const tick = (now: number) => {
      if (document.hidden) {
        pause()
        return
      }
      const elapsed = Math.max(0, now - started) / 1000
      const next = Math.min(last, origin + Math.floor(elapsed * rate))
      setFrame(next)
      if (next === last) pause()
      else request = requestAnimationFrame(tick)
    }

    const visibility = () => {
      if (document.hidden) pause()
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause()
    })
    observer.observe(element)
    document.addEventListener('visibilitychange', visibility)
    request = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(request)
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [startFrame, rate, last])

  function reset() {
    setStartFrame(null)
    setFrame(0)
  }

  const PlayIcon = playing ? Pause : Play

  return (
    <figure
      className="learn-figure learn-scenario learn-motion-lab"
      ref={stage}
    >
      <figcaption className="learn-figure-heading">
        Compare motion over two seconds
      </figcaption>
      <div className="learn-scenario-fields">
        <LabSelect
          label="Simulated frame rate"
          items={frameRates}
          value={fps}
          onChange={(next) => {
            reset()
            setFps(next)
          }}
        />
        <LabSelect
          label="Acceleration"
          items={accelerations}
          value={acceleration}
          onChange={(next) => {
            reset()
            setAcceleration(next)
          }}
        />
      </div>
      <MotionTracks sample={sample} rendererReady={canvasReady}>
        {hydrated && <MotionPixi sample={sample} onReady={setCanvasReady} />}
      </MotionTracks>
      <dl className="learn-scenario-metrics learn-motion-clock">
        <div>
          <dt>Elapsed time</dt>
          <dd>{readout.time.toFixed(3)} s</dd>
        </div>
        <div>
          <dt>Simulated frames</dt>
          <dd>
            {readout.frame} of {last}
          </dd>
        </div>
      </dl>
      <table className="learn-lab-table learn-motion-values">
        <thead>
          <tr>
            <th scope="col">Update</th>
            <th scope="col">Position</th>
            <th scope="col">Velocity</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Frame-based</th>
            <td>{readout.frameBased.position.toFixed(2)} units</td>
            <td>{readout.frameBased.velocity.toFixed(2)} units/s</td>
          </tr>
          <tr>
            <th scope="row">Elapsed time</th>
            <td>{readout.elapsedTime.position.toFixed(2)} units</td>
            <td>{readout.elapsedTime.velocity.toFixed(2)} units/s</td>
          </tr>
        </tbody>
      </table>
      <div className="learn-lab-actions">
        <Button
          className="learn-primary-action"
          variant="outline"
          size="sm"
          disabled={!hydrated}
          onClick={() => {
            if (playing) {
              setStartFrame(null)
            } else if (frame === last) {
              setFrame(0)
              setStartFrame(0)
            } else {
              setStartFrame(frame)
            }
          }}
        >
          <PlayIcon data-icon="inline-start" aria-hidden="true" />
          <span>
            {playing
              ? 'Pause motion'
              : frame === last
                ? 'Replay motion'
                : 'Play motion'}
          </span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hydrated || playing || frame === last}
          onClick={() => setFrame((value) => Math.min(last, value + 1))}
        >
          <span>Step one frame</span>
          <StepForward data-icon="inline-end" aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hydrated || (!playing && frame === 0)}
          onClick={reset}
        >
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          <span>Reset motion</span>
        </Button>
      </div>
      <p className="sr-only" role="status">
        {playing
          ? 'Playing motion.'
          : `Frame ${frame}. Frame-based position ${sample.frameBased.position.toFixed(2)} units. Elapsed-time position ${sample.elapsedTime.position.toFixed(2)} units.`}
      </p>
    </figure>
  )
}
