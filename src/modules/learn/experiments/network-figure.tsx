import { useDrag } from './use-drag'
import { useId } from 'react'
import type { evaluateNetwork } from './network'

const nodes = [
  { x: 70, y: 82, label: 'x₁', layer: 0 },
  { x: 70, y: 198, label: 'x₂', layer: 0 },
  { x: 310, y: 82, label: 'h₁', layer: 1 },
  { x: 310, y: 198, label: 'h₂', layer: 1 },
  { x: 550, y: 140, label: 'ŷ', layer: 2 },
]
const edges = [
  [0, 2],
  [1, 2],
  [0, 3],
  [1, 3],
  [2, 4],
  [3, 4],
]

export function NetworkFigure({
  values,
  stage,
  backward = false,
  caption,
  onLayer,
}: {
  values: ReturnType<typeof evaluateNetwork>
  stage: number
  backward?: boolean
  caption?: string
  onLayer?: (layer: number) => void
}) {
  const drag = useDrag((x) => {
    const layer = x < 190 ? 0 : x < 430 ? 1 : 2
    onLayer?.(backward ? 2 - layer : layer)
  })
  const title = useId()
  const arrow = useId()
  const numbers = [
    values.input,
    values.secondInput,
    values.h1,
    values.h2,
    values.prediction,
  ]
  const activeLayer = backward ? Math.max(0, 2 - stage) : stage
  const direction = backward ? 'Backward pass' : 'Forward pass'
  const description = `${direction}. Inputs ${values.input.toFixed(2)} and ${values.secondInput.toFixed(2)}. Hidden outputs ${values.h1.toFixed(3)} and ${values.h2.toFixed(3)}. Prediction ${values.prediction.toFixed(3)}.`

  return (
    <figure className="learn-figure">
      <figcaption data-page-reveal className="learn-figure-heading">
        {caption ?? direction}
      </figcaption>
      <svg
        {...(onLayer ? drag : {})}
        viewBox="0 0 620 254"
        role="img"
        aria-labelledby={title}
      >
        <title id={title}>{description}</title>
        <defs>
          <marker
            id={arrow}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" />
          </marker>
        </defs>
        <g className="learn-chart-label" textAnchor="middle">
          <text x={70} y={28}>
            Inputs
          </text>
          <text x={310} y={28}>
            Hidden layer
          </text>
          <text x={550} y={28}>
            Prediction
          </text>
        </g>
        {edges.map(([a, b]) => {
          const from = nodes[a]
          const to = nodes[b]
          const active = backward
            ? (stage === 1 && a === 2) || (stage >= 2 && a === 0 && b === 2)
            : to.layer === stage
          return (
            <line
              key={`${a}-${b}`}
              x1={from.x + 44}
              y1={from.y}
              x2={to.x - 46}
              y2={to.y}
              className={
                active
                  ? 'learn-network-edge learn-network-active'
                  : 'learn-network-edge'
              }
              markerEnd={backward ? undefined : `url(#${arrow})`}
              markerStart={backward ? `url(#${arrow})` : undefined}
            />
          )
        })}
        {nodes.map(({ x, y, label, layer }, index) => (
          <g
            key={label}
            className={
              layer === activeLayer
                ? 'learn-network-node learn-network-active'
                : 'learn-network-node'
            }
          >
            <rect x={x - 43} y={y - 31} width={86} height={62} rx={10} />
            <text x={x} y={y - 4} textAnchor="middle">
              {label}
            </text>
            <text
              x={x}
              y={y + 19}
              textAnchor="middle"
              className="learn-network-value"
            >
              {numbers[index].toFixed(layer === 0 ? 2 : 3)}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  )
}
