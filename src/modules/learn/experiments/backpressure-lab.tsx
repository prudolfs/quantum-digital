import { useEffect, useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LabSelect } from './lab-select'
import {
  buildQueueTrace,
  highWaterMark,
  recordCount,
  type QueueTick,
} from './backpressure'

const rates = { slow: 1, steady: 2, quick: 3 } as const
const speeds = [
  { value: 'slow', label: '1 record per tick' },
  { value: 'steady', label: '2 records per tick' },
  { value: 'quick', label: '3 records per tick' },
] satisfies { value: keyof typeof rates; label: string }[]

function QueueTrack({ title, current }: { title: string; current: QueueTick }) {
  const queued = current.sent - current.completed

  return (
    <section className="learn-queue-track">
      <div className="learn-queue-heading">
        <h3>{title}</h3>
        <strong>{queued} queued</strong>
      </div>
      <div className="learn-queue-slots" aria-hidden="true">
        {Array.from({ length: recordCount }, (_, index) => (
          <span
            key={index}
            data-filled={index < queued}
            data-over={index >= highWaterMark}
            data-marker={index === highWaterMark - 1}
          />
        ))}
      </div>
      <dl className="learn-queue-readouts">
        <div>
          <dt>Completed</dt>
          <dd>
            {current.completed} of {recordCount}
          </dd>
        </div>
        <div>
          <dt>Peak queue</dt>
          <dd>{current.peak}</dd>
        </div>
        <div>
          <dt>Producer</dt>
          <dd>
            {current.sent === recordCount
              ? 'All sent'
              : current.paused
                ? 'Waiting for drain'
                : 'Ready to send'}
          </dd>
        </div>
      </dl>
      {current.resumed && (
        <p className="learn-queue-notice">
          Drain signaled. The producer sent the next records.
        </p>
      )}
    </section>
  )
}

export default function BackpressureLab() {
  const [speed, setSpeed] = useState<keyof typeof rates>('slow')
  const [tick, setTick] = useState(0)
  const [playing, setPlaying] = useState(false)
  const hydrated = useHydrated()
  const unchecked = buildQueueTrace(rates[speed], false)
  const controlled = buildQueueTrace(rates[speed], true)
  const last = Math.max(unchecked.length, controlled.length) - 1
  const end = tick === last
  const running = playing && !end
  const PlayIcon = running ? Pause : Play
  const uncheckedTick = unchecked[Math.min(tick, unchecked.length - 1)]
  const controlledTick = controlled[Math.min(tick, controlled.length - 1)]

  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setTick(tick + 1), 650)
    return () => window.clearTimeout(timer)
  }, [running, tick])

  function reset() {
    setPlaying(false)
    setTick(0)
  }

  return (
    <figure className="learn-figure learn-scenario">
      <figcaption className="learn-figure-heading">
        How far ahead can the producer get?
      </figcaption>
      <LabSelect
        label="Destination speed"
        items={speeds}
        value={speed}
        onChange={(next) => {
          setSpeed(next)
          reset()
        }}
      />
      <p className="learn-lab-message">
        One block is one queued record. The vertical line marks the pause
        threshold at {highWaterMark}.
      </p>
      <div className="learn-queue-comparison">
        <QueueTrack title="Ignore backpressure" current={uncheckedTick} />
        <QueueTrack title="Wait for drain" current={controlledTick} />
      </div>
      <div className="learn-lab-actions">
        <Button
          variant="outline"
          size="sm"
          className="learn-primary-action"
          disabled={!hydrated}
          onClick={() => {
            if (end) setTick(0)
            setPlaying(!running)
          }}
        >
          <PlayIcon data-icon="inline-start" aria-hidden="true" />
          <span>
            {running ? 'Pause queues' : end ? 'Replay queues' : 'Play queues'}
          </span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hydrated || end || running}
          onClick={() => setTick(tick + 1)}
        >
          <span>Step forward</span>
          <StepForward data-icon="inline-end" aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hydrated || (tick === 0 && !running)}
          onClick={reset}
        >
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          <span>Reset queues</span>
        </Button>
      </div>
      <div className="learn-scenario-result" role="status">
        <strong>Tick {tick}</strong>
        <span>
          {end
            ? `Both finished ${recordCount} records. The queues peaked at ${uncheckedTick.peak} without backpressure and ${controlledTick.peak} with it.`
            : `${uncheckedTick.sent - uncheckedTick.completed} queued without backpressure. ${controlledTick.sent - controlledTick.completed} queued when the producer waits for drain.`}
        </span>
      </div>
    </figure>
  )
}
