import { useDrag } from './use-drag'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { LabRange } from './lab'
import { Playback, usePlayback } from './playback'
import { streamTrace } from './simulation'

export default function StreamLab() {
  const clock = usePlayback(8)
  const [producer, setProducer] = useState(8)
  const [consumer, setConsumer] = useState(3)
  const [respect, setRespect] = useState(true)
  const drag = useDrag((px) =>
    clock.seek(Math.min(8, Math.max(0, Math.round((px - 24) / 6.6) / 10))),
  )
  const { trace, baseline, max } = useMemo(() => {
    const free = streamTrace(producer, consumer, false)
    const bounded = streamTrace(producer, consumer, true)
    return {
      trace: respect ? bounded : free,
      baseline: respect ? free : bounded,
      max: Math.max(12, ...free.map((f) => f.queued)),
    }
  }, [consumer, producer, respect])
  const tick = Math.floor(clock.time * 10 + 1e-8)
  const frame = trace[tick]
  const y = (n: number) => 200 - (160 * n) / max
  const path = trace.map((f, i) => `${24 + i * 6.6},${y(f.queued)}`)
  return (
    <div ref={clock.ref} className="learn-figure learn-demo">
      <h3 data-page-reveal className="learn-figure-heading">
        Can you keep the queue below 8 KiB?
      </h3>
      <p data-page-reveal className="learn-lab-message">
        Write 1 KiB chunks for six seconds. At 8 KiB the writer pauses until the
        queue drains. Drag through time. Shaded bands show pauses and the dotted
        curve shows the opposite setting.
      </p>
      <svg
        {...drag}
        viewBox="0 0 576 254"
        role="img"
        aria-label="Queue size over eight seconds. Amber bands mark paused writes."
      >
        {[0, 2, 4, 6, 8].map((t) => (
          <g key={t}>
            <path d={`M${24 + t * 66} 32v168`} className="learn-plot-grid" />
            <text
              x={24 + t * 66}
              y="238"
              textAnchor="middle"
              className="learn-chart-label"
            >
              {t}s
            </text>
          </g>
        ))}
        {trace.map((f, i) =>
          f.waiting && i < 80 ? (
            <rect
              key={i}
              x={24 + i * 6.6}
              width={6.7}
              y={32}
              height={168}
              fill="var(--learn-amber)"
              opacity=".18"
            />
          ) : null,
        )}
        <path d="M24 200h528" className="learn-plot-grid" />
        <path d={`M24 ${y(8)}h528`} className="learn-boundary" />
        <text x="24" y={y(8) - 9} className="learn-chart-label">
          8 KiB
        </text>
        <polyline
          points={baseline
            .map((f, i) => `${24 + i * 6.6},${y(f.queued)}`)
            .join(' ')}
          stroke="var(--color-muted)"
          strokeDasharray="2 6"
          strokeWidth="2.5"
          fill="none"
        />
        <polyline
          points={path.join(' ')}
          stroke="var(--learn-teal)"
          opacity=".62"
          strokeWidth="3"
          fill="none"
        />
        <polyline
          points={path.slice(0, tick + 1).join(' ')}
          stroke="var(--learn-teal)"
          strokeWidth="4"
          fill="none"
        />
        <path
          d={`M${24 + tick * 6.6} 29V210`}
          stroke="var(--learn-amber)"
          strokeWidth="2"
        />
        <circle
          cx={24 + tick * 6.6}
          cy={y(frame.queued)}
          r="8"
          className="learn-sample-ring"
        />
      </svg>
      <div className="learn-demo-values">
        <span>{frame.queued} KiB queued</span>
        <span>{frame.pauses} pauses</span>
        <span>
          {tick >= 60
            ? frame.queued
              ? 'Draining'
              : 'Empty'
            : frame.waiting
              ? 'Paused'
              : 'Writing'}
        </span>
      </div>
      <div className="learn-demo-pair">
        <LabRange
          label="Write (KiB/s)"
          min={1}
          max={10}
          step={1}
          value={producer}
          onChange={setProducer}
        />
        <LabRange
          label="Read (KiB/s)"
          min={1}
          max={10}
          step={1}
          value={consumer}
          onChange={setConsumer}
        />
      </div>
      <Button
        size="sm"
        variant="outline"
        aria-pressed={respect}
        onClick={() => setRespect(!respect)}
      >
        Backpressure {respect ? 'on' : 'off'}
      </Button>
      <Playback
        clock={clock}
        reset={() => {
          setProducer(8)
          setConsumer(3)
          setRespect(true)
        }}
      />
    </div>
  )
}
