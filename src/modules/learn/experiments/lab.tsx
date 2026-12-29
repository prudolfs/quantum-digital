import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDrag } from './use-drag'
import { useId, type CSSProperties, type ReactNode } from 'react'
import { useHydrated } from '@tanstack/react-router'

type Range = readonly [number, number]
type Point = readonly [number, number]
type ChartScale = {
  x: (value: number) => number
  y: (value: number) => number
  points: (points: readonly Point[]) => string
}

export function Chart({
  title,
  description,
  xLabel,
  yLabel,
  xRange,
  yRange,
  legend,
  onScrub,
  children,
}: {
  title: string
  description: string
  xLabel: string
  yLabel: string
  xRange: Range
  yRange: Range
  legend?: ReactNode
  onScrub?: (value: number) => void
  children: (scale: ChartScale) => ReactNode
}) {
  const drag = useDrag((px) => {
    const fraction = Math.min(1, Math.max(0, (px - 64) / 516))
    onScrub?.(xRange[0] + fraction * (xRange[1] - xRange[0]))
  })
  const titleId = useId()
  const x = (value: number) =>
    64 + (516 * (value - xRange[0])) / (xRange[1] - xRange[0])
  const y = (value: number) =>
    234 - (204 * (value - yRange[0])) / (yRange[1] - yRange[0])
  const points = (values: readonly Point[]) =>
    values.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')
  const ticks = [0, 0.25, 0.5, 0.75, 1]

  return (
    <figure className="learn-figure">
      <figcaption data-page-reveal className="learn-figure-heading">
        {title}
      </figcaption>
      <svg
        {...(onScrub ? drag : {})}
        viewBox="0 0 615 287"
        role="img"
        aria-labelledby={titleId}
      >
        <title id={titleId}>{description}</title>
        {ticks.map((tick) => {
          const positionX = 64 + 516 * tick
          const positionY = 234 - 204 * tick
          return (
            <g key={tick} className="learn-plot-grid">
              <line x1={positionX} x2={positionX} y1={30} y2={234} />
              <line x1={64} x2={580} y1={positionY} y2={positionY} />
            </g>
          )
        })}
        {children({ x, y, points })}
        <g className="learn-chart-label">
          <text x={64} y={20}>
            {yLabel}
          </text>
          <text x={53} y={36} textAnchor="end">
            {yRange[1]}
          </text>
          <text x={53} y={234} textAnchor="end">
            {yRange[0]}
          </text>
          <text x={64} y={255} textAnchor="middle">
            {xRange[0]}
          </text>
          <text x={580} y={255} textAnchor="middle">
            {xRange[1]}
          </text>
          <text x={580} y={280} textAnchor="end">
            {xLabel}
          </text>
        </g>
      </svg>
      {legend && <ul className="learn-legend">{legend}</ul>}
    </figure>
  )
}

export function LabReset({ onReset }: { onReset: () => void }) {
  const hydrated = useHydrated()
  return (
    <Button
      type="button"
      disabled={!hydrated}
      variant="outline"
      size="icon"
      title="Reset experiment"
      aria-label="Reset experiment"
      onClick={onReset}
    >
      <RotateCcw aria-hidden="true" />
    </Button>
  )
}

export function LabRange({
  label,
  value,
  min,
  max,
  step,
  disabled = false,
  action,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  disabled?: boolean
  action?: ReactNode
  onChange: (value: number) => void
}) {
  const id = useId()
  const hydrated = useHydrated()

  return (
    <div className="learn-lab-range">
      <label htmlFor={id}>
        {label}{' '}
        <span aria-hidden="true">
          {value.toFixed(step < 0.01 ? 3 : step < 1 ? 2 : 0)}
        </span>
      </label>
      <div className="learn-slider-row">
        <input
          id={id}
          className="learn-range"
          style={
            {
              '--learn-range-progress': `${(100 * (value - min)) / (max - min)}%`,
            } as CSSProperties
          }
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={!hydrated || disabled}
          onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        />
        {action}
      </div>
    </div>
  )
}
