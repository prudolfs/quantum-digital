import { useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Chart, LabRange } from './lab'
import { gradientStep, quadraticLoss, quadraticSlope } from './optimization'

const initialWeight = -1
const maxSteps = 12

export default function GradientLab() {
  const [weights, setWeights] = useState([initialWeight])
  const [rate, setRate] = useState(0.2)
  const hydrated = useHydrated()
  const current = weights[weights.length - 1]
  const next = gradientStep(current, rate)
  const extent = Math.max(
    4,
    Math.ceil(Math.max(...weights.map((value) => Math.abs(value - 2)))),
  )
  const curve = Array.from({ length: 81 }, (_, index) => {
    const weight = 2 - extent + (2 * extent * index) / 80
    return [weight, quadraticLoss(weight)] as const
  })

  return (
    <>
      <Chart
        title="Drag to set a starting weight. Can you reach 2 in one step?"
        onScrub={(w) =>
          setWeights([Math.max(-2, Math.min(6, Math.round(w * 10) / 10))])
        }
        description={`Quadratic loss is lowest at weight 2. Current weight ${current.toFixed(3)}, current loss ${quadraticLoss(current).toFixed(3)}.`}
        xLabel="Weight"
        yLabel="Loss"
        xRange={[2 - extent, 2 + extent]}
        yRange={[0, extent ** 2]}
        legend={
          <>
            <li>
              <span className="learn-key" />
              Loss curve
            </li>
            <li>
              <span className="learn-key learn-key-dashed" />
              Steps taken
            </li>
          </>
        }
      >
        {({ x, y, points }) => (
          <>
            <polyline className="learn-curve" points={points(curve)} />
            <polyline
              className="learn-curve learn-curve-dashed"
              points={points(
                weights.map((weight) => [weight, quadraticLoss(weight)]),
              )}
            />

            <circle
              className="learn-sample-ring"
              cx={x(current)}
              cy={y(quadraticLoss(current))}
              r={8}
            />
            <circle
              className="learn-sample-dot"
              cx={x(current)}
              cy={y(quadraticLoss(current))}
              r={3.5}
            />
          </>
        )}
      </Chart>
      <div className="learn-controls">
        <LabRange
          label="Starting weight"
          min={-2}
          max={6}
          step={0.1}
          value={weights[0]}
          onChange={(w) => setWeights([w])}
        />
        <LabRange
          label="Learning rate"
          value={rate}
          min={0.05}
          max={1.1}
          step={0.05}
          onChange={setRate}
        />
        <div className="learn-lab-actions">
          <Button
            size="sm"
            variant="outline"
            disabled={!hydrated || weights.length > maxSteps}
            onClick={() => setWeights([...weights, next])}
          >
            Take a step <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            aria-label="Reset gradient descent"
            title="Reset gradient descent"
            disabled={!hydrated}
            onClick={() => {
              setWeights([initialWeight])
              setRate(0.2)
            }}
          >
            <RotateCcw aria-hidden="true" />
          </Button>
          <span>
            Step {weights.length - 1} of {maxSteps}
          </span>
        </div>
        <p className="learn-readout" role="status">
          <span>Weight {current.toFixed(3)}</span>
          <span>Loss {quadraticLoss(current).toFixed(3)}</span>
          <span>Slope {quadraticSlope(current).toFixed(3)}</span>
          <span>Next weight {next.toFixed(3)}</span>
        </p>
      </div>
    </>
  )
}
