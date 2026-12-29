import { HoverScene } from './experiments/robotics/quad'
import { useState } from 'react'
import { LabRange, LabReset } from './experiments/lab'
import {
  defaultThreshold,
  PerceptronFigure,
  sampleScore,
} from './experiments/perceptron-figure'
import { position, streamTrace, trajectory } from './experiments/simulation'
import { useDrag } from './experiments/use-drag'

function BoundaryScene() {
  const [threshold, setThreshold] = useState(defaultThreshold)
  const prediction = Number(threshold <= sampleScore)
  return (
    <>
      <div className="learn-scene-heading">
        Drag the boundary past A<output>Class {prediction}</output>
      </div>
      <div className="learn-scene-plot">
        <PerceptronFigure threshold={threshold} onChange={setThreshold} />
      </div>
      <LabRange
        label="Threshold"
        value={threshold}
        min={0.3}
        max={0.75}
        step={0.01}
        onChange={setThreshold}
        action={<LabReset onReset={() => setThreshold(defaultThreshold)} />}
      />
    </>
  )
}

function QueueScene() {
  const [rate, setRate] = useState(8)
  const trace = streamTrace(rate, 3, true)
  const pauses = trace[60].pauses
  const drag = useDrag((x) =>
    setRate(Math.max(1, Math.min(10, Math.round((x - 48) / 53) + 1))),
  )
  return (
    <>
      <div className="learn-scene-heading">
        Can you avoid a pause?
        <output>
          {pauses} {pauses === 1 ? 'pause' : 'pauses'}
        </output>
      </div>
      <div className="learn-scene-plot">
        <svg
          {...drag}
          viewBox="0 0 576 280"
          role="img"
          aria-label="Queue size during six seconds of writes. A reader drains three KiB per second. The writer pauses at eight KiB."
        >
          {Array.from({ length: 60 }, (_, i) => {
            const frame = trace[i + 1]
            return (
              <rect
                className="learn-queue-bar"
                style={{ animationDelay: `${(i - 60) * 40}ms` }}
                key={i}
                x={32 + i * 8.6}
                y={218 - frame.queued * 20}
                width="6.4"
                height={frame.queued * 20}
                rx="2"
                fill={
                  frame.waiting ? 'var(--learn-amber)' : 'var(--learn-teal)'
                }
              />
            )
          })}
          <path d="M30 58H548" className="learn-boundary" />
          <g className="learn-chart-label">
            <text x="30" y="40">
              8 KiB limit
            </text>
            <text x="548" y="40" textAnchor="end">
              Read 3 KiB/s
            </text>
            {[0, 2, 4, 6].map((t) => (
              <text key={t} x={31 + t * 86} y="251" textAnchor="middle">
                {t}s
              </text>
            ))}
          </g>
          <path d="M30 221H548" className="learn-plot-grid" />
        </svg>
      </div>
      <LabRange
        label="Write rate (KiB/s)"
        value={rate}
        min={1}
        max={10}
        step={1}
        onChange={setRate}
        action={<LabReset onReset={() => setRate(8)} />}
      />
    </>
  )
}

const targetY = 204

function LaunchScene() {
  const [vertical, setVertical] = useState(80)
  const velocity = { x: 120, y: vertical }
  const drag = useDrag(
    (_, y) =>
      setVertical(Math.max(-90, Math.min(90, Math.round((y - 160) / 1.45)))),
    'xy',
  )
  const end = position(velocity, 4)
  return (
    <>
      <div className="learn-scene-heading">
        Drag to hit the ring
        <output>
          {Math.abs(end.y - targetY) <= 14
            ? 'Hit!'
            : `${Math.abs(end.y - targetY)} px off`}
        </output>
      </div>
      <div className="learn-scene-plot">
        <svg
          {...drag}
          viewBox="0 0 576 320"
          role="img"
          aria-label="Drag up or down to aim the four-second trajectory at the ring on the right. The horizontal speed is 120 pixels per second."
        >
          <path
            d="M25 18H548V302H25"
            stroke="var(--learn-violet)"
            fill="none"
            strokeWidth="3"
          />
          <circle cx="528" cy={targetY} r="20" className="learn-sample-ring" />
          <circle cx="528" cy={targetY} r="5" className="learn-sample-dot" />
          <path
            d={trajectory(velocity)}
            className="learn-flight"
            stroke="var(--learn-teal)"
            fill="none"
            strokeWidth="4"
            strokeDasharray="1 12"
            strokeLinecap="round"
          />
          {[0, 1, 2, 3, 4].map((t) => {
            const p = position(velocity, t)
            return (
              <circle
                key={t}
                cx={p.x}
                cy={p.y}
                r={t === 4 ? 11 : 6}
                className="learn-point-one"
              />
            )
          })}
          <line
            x1="48"
            y1="160"
            x2="222"
            y2={160 + vertical * 1.45}
            strokeWidth="4"
            stroke="var(--learn-amber)"
          />

          <circle
            cx="222"
            cy={160 + vertical * 1.45}
            r="14"
            className="learn-sample-ring"
          />
          <circle
            cx="222"
            cy={160 + vertical * 1.45}
            r="5"
            className="learn-sample-dot"
          />
          <circle
            className="learn-aim-handle"
            cx="222"
            cy={160 + vertical * 1.45}
            r="42"
            fill="transparent"
          />
        </svg>
      </div>
      <LabRange
        label="Vertical velocity (px/s)"
        min={-90}
        max={90}
        step={1}
        value={vertical}
        onChange={setVertical}
        action={<LabReset onReset={() => setVertical(80)} />}
      />
    </>
  )
}

export function SubjectScene({
  subject,
  onInteract,
}: {
  subject: string
  onInteract: () => void
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      className="learn-scene"
      data-hovered={hovered}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={onInteract}
      onClick={onInteract}
      onChange={onInteract}
    >
      {subject === 'machine-learning' ? (
        <BoundaryScene />
      ) : subject === 'software-engineering' ? (
        <QueueScene />
      ) : subject === 'robotics' ? (
        <HoverScene />
      ) : (
        <LaunchScene />
      )}
    </div>
  )
}
