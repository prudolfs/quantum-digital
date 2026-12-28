import { useDrag } from './use-drag'
import { useId } from 'react'

export const defaultThreshold = 0.5
const sample = [0.65, 0.45] as const
const points = [
  [0.2, 0.24],
  [0.37, 0.45],
  [0.38, 0.17],
  [0.17, 0.56],
  [0.52, 0.28],
  [0.44, 0.6],
  [0.58, 0.78],
  [0.8, 0.73],
  [0.73, 0.88],
  [0.85, 0.57],
  [0.89, 0.37],
  [0.96, 0.64],
] as const
const weightX = 60
const weightY = 40
const ticks = [0, 0.25, 0.5, 0.75, 1]

function score(x: number, y: number) {
  return (weightX * Math.round(x * 100) + weightY * Math.round(y * 100)) / 10000
}

const x = (value: number) => 38 + value * 555
const y = (value: number) => 256 - value * 242

export const sampleScore = score(...sample)

export function PerceptronFigure({
  threshold = defaultThreshold,
  onChange,
}: {
  threshold?: number
  onChange?: (value: number) => void
}) {
  const drag = useDrag((px, py) => {
    const value = ((px - x(0)) / 555) * weightX + ((y(0) - py) / 242) * weightY
    onChange?.(Math.min(75, Math.max(30, Math.round(value))) / 100)
  }, 'xy')
  const descriptionId = useId()
  const xTop = (threshold * 100 - weightY) / weightX
  const xBottom = (threshold * 100) / weightX
  const left = [
    Math.max(0, xTop),
    xTop < 0 ? (threshold * 100) / weightY : 1,
  ] as const
  const right = [
    Math.min(1, xBottom),
    xBottom > 1 ? (threshold * 100 - weightX) / weightY : 0,
  ] as const
  const classOne = [
    left,
    [Math.max(0, xTop), 1],
    [1, 1],
    ...(xBottom < 1 ? [[1, 0]] : []),
    right,
  ]

  return (
    <figure className="learn-figure">
      <figcaption data-page-reveal className="learn-figure-heading">
        {onChange ? 'Drag the boundary past Sample A' : 'Decision boundary'}
      </figcaption>
      <svg
        {...(onChange ? drag : {})}
        viewBox="0 -6 615 294"
        role="img"
        aria-labelledby={descriptionId}
      >
        <title id={descriptionId}>
          {`Two input features. A dashed boundary separates class 0 squares from class 1 circles. Sample A has score ${sampleScore.toFixed(2)} and is in class ${Number(sampleScore >= threshold)} at threshold ${threshold.toFixed(2)}.`}
        </title>
        <rect
          x={x(0)}
          y={y(1)}
          width={x(1) - x(0)}
          height={y(0) - y(1)}
          className="learn-region-zero"
        />
        <polygon
          points={classOne.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')}
          className="learn-region-one"
        />
        {ticks.map((tick) => (
          <g key={tick} className="learn-plot-grid">
            <line x1={x(tick)} x2={x(tick)} y1={y(0)} y2={y(1)} />
            <line x1={x(0)} x2={x(1)} y1={y(tick)} y2={y(tick)} />
          </g>
        ))}
        <line
          x1={x(left[0])}
          y1={y(left[1])}
          x2={x(right[0])}
          y2={y(right[1])}
          className="learn-boundary"
        />
        {onChange && (
          <g
            className="learn-aim-handle"
            transform={`translate(${x((left[0] + right[0]) / 2)} ${y((left[1] + right[1]) / 2)})`}
          >
            <circle className="learn-aim-handle" r="36" fill="transparent" />
            <circle r="14" fill="var(--learn-violet)" />
            <path
              d="M-3 -5v10 M3 -5v10"
              stroke="var(--learn-technical)"
              strokeWidth="2.5"
            />
          </g>
        )}
        {points.map(([a, b]) =>
          score(a, b) >= threshold ? (
            <circle
              key={a}
              cx={x(a)}
              cy={y(b)}
              r={5}
              className="learn-point-one"
            />
          ) : (
            <rect
              key={a}
              x={x(a) - 4}
              y={y(b) - 4}
              width={8}
              height={8}
              rx={1}
              className="learn-point-zero"
            />
          ),
        )}
        <circle
          cx={x(sample[0])}
          cy={y(sample[1])}
          r={8}
          className="learn-sample-ring"
        />
        <circle
          cx={x(sample[0])}
          cy={y(sample[1])}
          r={3}
          className="learn-sample-dot"
        />
        <text
          x={x(sample[0]) + 13}
          y={y(sample[1]) + 5}
          className="learn-sample-label"
        >
          Sample A
        </text>
        <g className="learn-chart-label">
          <text x={x(0)} y={11}>
            Feature x₂
          </text>
          <text x={20} y={y(1) + 5}>
            1
          </text>
          <text x={20} y={y(0)}>
            0
          </text>
          <text x={x(1)} y={278} textAnchor="end">
            Feature x₁
          </text>
        </g>
      </svg>
      <ul className="learn-legend" aria-hidden="true">
        <li>
          <span className="learn-legend-zero" />
          Class 0
        </li>
        <li>
          <span className="learn-legend-one" />
          Class 1
        </li>
        <li>
          <span className="learn-legend-boundary" />
          Boundary
        </li>
      </ul>
    </figure>
  )
}
