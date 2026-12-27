import { useEffect, useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LabSelect } from './lab-select'

const duration = 300
const arrivals = [
  { value: '50', label: '50 ms' },
  { value: '100', label: '100 ms' },
  { value: '250', label: '250 ms' },
]

function RequestTrack({
  title,
  blocks,
  time,
  arrival,
}: {
  title: string
  blocks: boolean
  time: number
  arrival: number
}) {
  const arrived = time >= arrival
  const responded = time >= (blocks ? duration : arrival)
  const delay = blocks ? duration - arrival : 0
  return (
    <section className="learn-request-track">
      <h3>{title}</h3>
      <div
        className="learn-request-band"
        aria-hidden="true"
        data-blocks={blocks}
      >
        <span
          className="learn-request-elapsed"
          style={{ width: `${(time / duration) * 100}%` }}
        />
        {arrived && (
          <span
            className="learn-request-arrival"
            style={{ left: `${(arrival / duration) * 100}%` }}
          />
        )}
        {responded && (
          <span
            className="learn-request-reply"
            style={{
              left: `${((blocks ? duration : arrival) / duration) * 100}%`,
            }}
          />
        )}
      </div>
      <p>
        <strong>B · </strong>
        {responded
          ? `Can respond at ${blocks ? duration : arrival} ms. Waited ${delay} ms.`
          : arrived
            ? `Queued since ${arrival} ms.`
            : `Arrives at ${arrival} ms.`}
      </p>
    </section>
  )
}

export default function NodeEventLoopLab() {
  const [arrival, setArrival] = useState('100')
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const hydrated = useHydrated()
  const schedule = [0, Number(arrival), duration]
  const time = schedule[step]
  const end = step === schedule.length - 1
  const running = playing && !end
  const PlayIcon = running ? Pause : Play

  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setStep(step + 1), 900)
    return () => window.clearTimeout(timer)
  }, [running, step])

  return (
    <figure className="learn-figure learn-scenario learn-event-loop">
      <figcaption className="learn-figure-heading">
        One slow request, two outcomes
      </figcaption>
      <LabSelect
        label="Request B arrives at"
        items={arrivals}
        value={arrival}
        onChange={(next) => {
          setArrival(next)
          setStep(0)
          setPlaying(false)
        }}
      />
      <div className="learn-request-timeline">
        <div className="learn-request-axis" aria-hidden="true">
          <span>0 ms</span>
          <span>100</span>
          <span>200</span>
          <span>300 ms</span>
        </div>
        <RequestTrack
          title="A waits for storage"
          time={time}
          arrival={Number(arrival)}
          blocks={false}
        />
        <RequestTrack
          title="A runs synchronous JavaScript"
          time={time}
          arrival={Number(arrival)}
          blocks
        />
        <ul className="learn-request-legend">
          <li>
            <span className="learn-request-arrival" aria-hidden="true" />B
            arrives
          </li>
          <li>
            <span className="learn-request-reply" aria-hidden="true" />B can
            respond
          </li>
        </ul>
      </div>
      <div className="learn-lab-actions">
        <Button
          variant="outline"
          size="sm"
          className="learn-primary-action"
          disabled={!hydrated}
          onClick={() => {
            if (end) setStep(0)
            setPlaying(!running)
          }}
        >
          <PlayIcon data-icon="inline-start" aria-hidden="true" />
          <span>
            {running
              ? 'Pause timeline'
              : end
                ? 'Replay timeline'
                : 'Play timeline'}
          </span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hydrated || end || running}
          onClick={() => setStep(step + 1)}
        >
          <span>Step forward</span>
          <StepForward data-icon="inline-end" aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hydrated || (step === 0 && !running)}
          onClick={() => {
            setPlaying(false)
            setStep(0)
          }}
        >
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          <span>Reset timeline</span>
        </Button>
      </div>
      <div className="learn-scenario-result" role="status">
        <strong>{time} ms</strong>
        <span>
          {end
            ? `A finishes in both runs. B waited 0 ms while A was waiting for storage, and ${duration - Number(arrival)} ms while A occupied the JavaScript thread.`
            : step === 0
              ? 'A starts in both runs. Predict when B can answer.'
              : 'B can run while A waits for storage. In the synchronous run, B is still queued.'}
        </span>
      </div>
    </figure>
  )
}
