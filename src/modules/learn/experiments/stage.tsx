import {
  useId,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
} from 'react'
import { Button } from '@/components/ui/button'
import { LabRange, LabReset } from './lab'
import { Playback, usePlayback } from './playback'

export const mint = 'var(--learn-teal)',
  gold = 'var(--learn-amber)',
  violet = 'var(--learn-violet)',
  blue = 'var(--learn-link)',
  ink = 'var(--learn-technical)',
  muted = 'var(--color-muted)'
export const rad = Math.PI / 180
export const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n))
export const series = <T,>(count: number, fn: (index: number) => T) =>
  Array.from({ length: count }, (_, i) => fn(i))
export type Point = [number, number]
export function line(
  x: number,
  y: number,
  u: number,
  v: number,
  color = muted,
  width = 2,
  dashed = false,
) {
  return (
    <line
      x1={x}
      y1={y}
      x2={u}
      y2={v}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dashed ? '6 6' : undefined}
      strokeLinecap="round"
    />
  )
}
export function dot(x: number, y: number, r = 9, color = mint) {
  return (
    <circle cx={x} cy={y} r={r} fill={color} stroke={ink} strokeWidth={2} />
  )
}
export function grip(x: number, y: number, color = gold) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="19" fill={color} opacity=".16" />
      <circle r="11" fill={ink} stroke={color} strokeWidth="3" />
      <circle r="5" fill={color} />
    </g>
  )
}
export function trace(points: Point[], color = mint, width = 3) {
  return (
    <polyline
      points={points.join(' ')}
      stroke={color}
      fill="none"
      strokeWidth={width}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  )
}
export function arrow(
  x: number,
  y: number,
  dx: number,
  dy: number,
  color = mint,
) {
  const l = Math.hypot(dx, dy)
  if (l < 1) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${Math.atan2(dy, dx) / rad})`}>
      {line(0, 0, l, 0, color, 4)}
      <path
        transform={`translate(${l} 0) scale(${Math.min(1, l / 14)})`}
        d="M3 0 -12 -7 -9 0 -12 7Z"
        fill={color}
      />
    </g>
  )
}
export function label(x: number, y: number, text: string, color = muted) {
  return (
    <text
      x={x}
      y={y}
      fill={color}
      textAnchor="middle"
      dominantBaseline="middle"
    >
      {text}
    </text>
  )
}
type Control = [
  name: string,
  min: number,
  max: number,
  initial: number,
  step?: number,
]
export type Drag = {
  x: number
  y: number
  start: Point
  initial: number[]
  phase: 'down' | 'move' | 'up'
  samples: number[][]
}
type Config = {
  title: string
  hint: string
  controls: Control[]
  duration?: number
  start?: number
  choices?: string[]
  initial?: number[]
  draw: (
    v: number[],
    time: number,
    id: string,
  ) => { scene: ReactNode; stats: Record<string, string | number> }
  drag?: (v: number[], event: Drag, time: number) => number[] | undefined
  launch?: boolean
  changeChoice?: (next: number[], index: number) => number[]
  keyboard?: (v: number[], key: string) => number[] | undefined
}
export function lab(config: Config, kind = 'physics') {
  const { controls, choices, duration, title, hint, draw, drag, launch } =
    config
  const defaults = [
    ...controls.map((c) => c[3]),
    ...(choices ? [0] : []),
    ...(config.initial ?? []),
  ]
  return function PhysicsLab() {
    const clock = usePlayback(duration ?? 1, config.start)
    const [v, set] = useState(defaults)
    const id = useId()
    const gesture = useRef<Drag | null>(null)
    const { scene, stats } = draw(v, clock.time, id)
    function update(values: number[]) {
      set(
        values.map((value, i) => {
          const c = controls[i]
          if (!c) return value
          const step = c[4] ?? 1
          return clamp(Math.round(value / step) * step, c[1], c[2])
        }),
      )
    }
    function change(i: number, n: number) {
      const next = v.slice()
      next[i] = n
      update(
        config.changeChoice && i === controls.length
          ? config.changeChoice(next, n)
          : next,
      )
      if (launch) clock.seek(0)
    }
    function input(e: PointerEvent<SVGSVGElement>, phase: Drag['phase']) {
      if (!drag || !e.isPrimary || (!gesture.current && phase !== 'down'))
        return
      const svg = e.currentTarget
      const matrix = svg.getScreenCTM()
      if (!matrix) return
      const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        matrix.inverse(),
      )
      if (phase === 'down') {
        if (e.button !== 0) return
        svg.setPointerCapture(e.pointerId)
        gesture.current = {
          x,
          y,
          phase,
          start: [x, y],
          initial: v,
          samples: [],
        }
      }
      const event = gesture.current!
      if (launch) event.samples.push([x, y, e.timeStamp])
      const next = drag(v, { ...event, x, y, phase }, clock.time)
      if (next) {
        update(next)
        if (launch) {
          if (phase === 'up') clock.restart()
          else clock.seek(0)
        }
      }
      if (phase === 'up') gesture.current = null
    }
    const reset = () => {
      set(defaults)
      clock.seek(config.start ?? 0)
    }
    return (
      <div
        ref={clock.ref}
        className={`learn-figure learn-demo learn-stage ${kind}-lab`}
      >
        <h3 data-page-reveal className="learn-figure-heading">
          {title}
        </h3>
        <p data-page-reveal className="learn-lab-message">
          {hint}
        </p>
        <div className="learn-launch">
          <svg
            viewBox="0 0 560 300"
            role={config.keyboard ? 'application' : 'img'}
            tabIndex={config.keyboard ? 0 : undefined}
            onKeyDown={(e) => {
              const next = config.keyboard?.(v, e.key)
              if (next) {
                e.preventDefault()
                update(next)
              }
            }}
            aria-label={title}
            className={drag ? 'learn-drag' : undefined}
            onPointerDown={(e) => input(e, 'down')}
            onPointerMove={(e) => input(e, 'move')}
            onPointerUp={(e) => input(e, 'up')}
            onPointerCancel={() => (gesture.current = null)}
            onLostPointerCapture={() => (gesture.current = null)}
          >
            {scene}
          </svg>
        </div>
        <div className="learn-motion-stats">
          {Object.entries(stats).map(([key, value]) => (
            <span key={key}>
              {key}
              <strong>{value}</strong>
            </span>
          ))}
        </div>
        {choices && (
          <div className="learn-lab-choices">
            {choices.map((name, i) => (
              <Button
                key={name}
                size="sm"
                aria-pressed={i === v[controls.length]}
                variant={i === v[controls.length] ? 'default' : 'outline'}
                onClick={() => change(controls.length, i)}
              >
                {name}
              </Button>
            ))}
          </div>
        )}
        <div className="learn-demo-pair">
          {controls.map(([name, min, max, , step], i) => (
            <LabRange
              key={name}
              label={name}
              min={min}
              max={max}
              step={step ?? 1}
              value={v[i]}
              onChange={(n) => change(i, n)}
            />
          ))}
        </div>
        {duration ? (
          <Playback clock={clock} reset={reset} />
        ) : (
          <div className="physics-reset">
            <LabReset onReset={reset} />
          </div>
        )}
      </div>
    )
  }
}
