import { useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Chart, LabRange, LabReset } from './lab'
import {
  forward,
  gradientTrace,
  initialWeight,
  weightLoss,
  weightProbe,
} from './network'
import { NetworkFigure } from './network-figure'

const values = forward()
const trace = gradientTrace()
const curve = Array.from({ length: 51 }, (_, index) => {
  const weight = 0.1 + index / 50
  return [weight, weightLoss(weight)] as const
})

const messages = [
  `Start at the loss. Its derivative with respect to the prediction is ${trace.lossToOutput.toFixed(4)}.`,
  `Go through output sigmoid and the 0.9 connection. The gradient reaching h₁ is ${trace.lossToFirstHidden.toFixed(4)}.`,
  `Multiply by the local sigmoid derivative and x₁. The gradient at the first weight is ${trace.weightGradient.toFixed(4)}.`,
]

export default function BackpropLab() {
  const [stage, setStage] = useState(0)
  const [epsilon, setEpsilon] = useState(0.01)
  const hydrated = useHydrated()
  const probe = weightProbe(epsilon)
  const difference = Math.abs(probe.slope - trace.weightGradient)

  return (
    <>
      <NetworkFigure
        onLayer={setStage}
        caption="Trace the gradient from prediction to input"
        values={values}
        stage={stage}
        backward
      />
      <div className="learn-controls">
        <div className="learn-lab-actions">
          <Button
            size="icon"
            variant="outline"
            aria-label="Previous backward step"
            title="Previous backward step"
            disabled={!hydrated || stage === 0}
            onClick={() => setStage(stage - 1)}
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          <span>
            {stage + 1} of {messages.length} · Trace one gradient
          </span>
          <Button
            size="icon"
            variant="outline"
            aria-label="Next backward step"
            title="Next backward step"
            disabled={!hydrated || stage === messages.length - 1}
            onClick={() => setStage(stage + 1)}
          >
            <ArrowRight aria-hidden="true" />
          </Button>
          <LabReset
            onReset={() => {
              setStage(0)
              setEpsilon(0.01)
            }}
          />
        </div>
        <p className="learn-lab-message" role="status">
          {messages[stage]}
        </p>
      </div>
      <div className="learn-gradient-check">
        <Chart
          title="Drag a probe. How close can the two slopes get?"
          onScrub={(w) =>
            setEpsilon(
              Math.max(
                0.01,
                Math.round(Math.abs(w - initialWeight) * 100) / 100,
              ),
            )
          }
          description={`Loss near weight ${initialWeight}. The probe weights are ${probe.lowerWeight.toFixed(2)} and ${probe.upperWeight.toFixed(2)}. Changing their distance changes the slope estimate.`}
          xLabel="First weight"
          yLabel="Squared loss"
          xRange={[0.1, 1.1]}
          yRange={[0.17, 0.22]}
          legend={
            <>
              <li>
                <span className="learn-key" />
                Loss curve
              </li>
              <li>
                <span className="learn-key learn-key-dashed" />
                Slope between probes
              </li>
            </>
          }
        >
          {({ x, y, points }) => (
            <>
              <polyline className="learn-curve" points={points(curve)} />
              <line
                className="learn-curve learn-curve-dashed"
                x1={x(probe.lowerWeight)}
                y1={y(probe.lowerLoss)}
                x2={x(probe.upperWeight)}
                y2={y(probe.upperLoss)}
              />
              <circle
                className="learn-probe-point"
                cx={x(probe.lowerWeight)}
                cy={y(probe.lowerLoss)}
                r={5}
              />
              <circle
                className="learn-probe-point"
                cx={x(probe.upperWeight)}
                cy={y(probe.upperLoss)}
                r={5}
              />
            </>
          )}
        </Chart>
        <div className="learn-controls">
          <p className="learn-lab-message">
            The slider moves two test weights around 0.60. The slope between
            them estimates the gradient at 0.60.
          </p>
          <LabRange
            label="Weight perturbation"
            min={0.01}
            max={0.5}
            step={0.01}
            value={epsilon}
            onChange={setEpsilon}
          />
          <div className="learn-readout" role="status">
            <span>
              Probe weights {probe.lowerWeight.toFixed(2)} and{' '}
              {probe.upperWeight.toFixed(2)}
            </span>
            <span>Chain rule {trace.weightGradient.toFixed(6)}</span>
            <span>Numerical check {probe.slope.toFixed(6)}</span>
            <span>Difference {difference.toExponential(2)}</span>
          </div>
        </div>
      </div>
    </>
  )
}
