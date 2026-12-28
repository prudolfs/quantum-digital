import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { LabRange } from './lab'
import { Playback, usePlayback } from './playback'
import { position, type Velocity } from './simulation'
import { useDrag } from './use-drag'

const initial = { x: 60, y: 80 }
const duration = 4
function trajectory(v: Velocity) {
  const end = position(v, duration)
  const hit = v.y ? 132 / Math.abs(v.y) : duration
  const wall = { x: 48 + v.x * hit, y: v.y > 0 ? 292 : 28 }
  return `M48 160 ${hit < duration ? `L${wall.x} ${wall.y}` : ''}L${end.x} ${end.y}`
}

export default function VelocityLab() {
  const clock = usePlayback(duration)
  const [v, setV] = useState(initial)
  const [ghost, setGhost] = useState<Velocity | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ball = position(v, clock.time)
  function change(next: Velocity) {
    clock.seek(0)
    setV(next)
  }
  const drag = useDrag(
    (x, y) =>
      change({
        x: Math.min(120, Math.max(0, Math.round((x - 48) / 1.5))),
        y: Math.min(90, Math.max(-90, Math.round((y - 160) / 1.5))),
      }),
    'xy',
  )
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    ctx.clearRect(0, 0, 576, 320)
    ctx.fillStyle = getComputedStyle(ctx.canvas).color
    for (let i = 1; i <= 30; i++) {
      const t = clock.time - i / 40
      if (t < 0) break
      const p = position(v, t)
      ctx.globalAlpha = (1 - i / 31) * 0.45
      ctx.beginPath()
      ctx.arc(p.x, p.y, 8 - i / 5, 0, Math.PI * 2)
      ctx.fill()
    }
  }, [v, clock.time])
  return (
    <div ref={clock.ref} className="learn-figure learn-demo">
      <h3 className="learn-figure-heading">
        Can you reach the far wall in four seconds?
      </h3>
      <p className="learn-lab-message">
        Drag to aim, then press Play. Save a path and change one component. The
        top and bottom reflect vertical velocity.
      </p>
      <div className="learn-launch">
        <canvas ref={canvas} width="1152" height="640" aria-hidden="true" />
        <svg
          viewBox="0 0 576 320"
          {...drag}
          role="img"
          aria-label="Velocity vector and four-second path with elastic reflection"
        >
          <path
            d="M22 18H538V302H22"
            stroke="var(--learn-violet)"
            strokeWidth="3"
            fill="none"
          />
          <path d="M48 25V295M28 160H538" className="learn-plot-grid" />
          {ghost && (
            <path
              d={trajectory(ghost)}
              fill="none"
              stroke="var(--learn-violet)"
              strokeWidth="4"
              strokeDasharray="9 7"
            />
          )}
          <path
            d={trajectory(v)}
            stroke="var(--learn-teal)"
            strokeDasharray="2 8"
            strokeLinecap="round"
            strokeWidth="3"
            fill="none"
          />
          {ghost && (
            <circle
              cx={position(ghost, clock.time).x}
              cy={position(ghost, clock.time).y}
              r={13}
              fill="none"
              stroke="var(--learn-violet)"
              strokeWidth={3}
            />
          )}
          {[1, 2, 3, 4].map((t) => {
            const p = position(v, t)
            return (
              <circle
                key={t}
                cx={p.x}
                cy={p.y}
                r="5"
                className="learn-point-one"
              />
            )
          })}
          <g transform="translate(48 160)">
            <path
              d={`M0 0H${v.x * 1.5}V${v.y * 1.5}`}
              fill="none"
              stroke="var(--learn-amber)"
              strokeDasharray="4 4"
            />
            <line
              x2={v.x * 1.5}
              y2={v.y * 1.5}
              stroke="var(--learn-amber)"
              strokeWidth="4"
            />
            <circle
              cx={v.x * 1.5}
              cy={v.y * 1.5}
              r="12"
              className="learn-sample-ring"
            />
            <circle
              cx={v.x * 1.5}
              cy={v.y * 1.5}
              r="5"
              className="learn-sample-dot"
            />
          </g>
          <circle cx={ball.x} cy={ball.y} r="10" className="learn-point-one" />
        </svg>
      </div>
      <div className="learn-demo-values">
        <span>{Math.hypot(v.x, v.y).toFixed(1)} px/s</span>
        <span>Δx {Math.round(ball.x - 48)} px</span>
        <span>Δy {Math.round(ball.y - 160)} px</span>
      </div>
      <div className="learn-demo-pair">
        <LabRange
          label="Horizontal (px/s)"
          min={0}
          max={120}
          step={1}
          value={v.x}
          onChange={(x) => change({ ...v, x })}
        />
        <LabRange
          label="Vertical (px/s)"
          min={-90}
          max={90}
          step={1}
          value={v.y}
          onChange={(y) => change({ ...v, y })}
        />
      </div>
      <Button
        size="sm"
        variant="outline"
        aria-pressed={!!ghost}
        onClick={() => setGhost(ghost ? null : v)}
      >
        {ghost ? 'Clear saved path' : 'Save path'}
      </Button>
      <Playback
        clock={clock}
        reset={() => {
          setV(initial)
          setGhost(null)
        }}
      />
    </div>
  )
}
