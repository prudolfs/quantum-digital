import { useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LabRange, LabReset } from './lab'
import { firstInput, forward } from './network'
import { NetworkFigure } from './network-figure'

const steps = ['Inputs', 'Hidden layer', 'Output']

export default function ForwardLab() {
  const [input, setInput] = useState(firstInput)
  const [stage, setStage] = useState(0)
  const hydrated = useHydrated()
  const values = forward(input)
  const detail = [
    `x₁ = ${input.toFixed(2)} and x₂ = 0.45. Both values go to each hidden unit.`,
    `Hidden sums are ${values.z1.toFixed(3)} and ${values.z2.toFixed(3)}. Applying sigmoid gives ${values.h1.toFixed(3)} and ${values.h2.toFixed(3)}.`,
    `The output sum is ${values.outputSum.toFixed(3)}. Its sigmoid is the prediction ${values.prediction.toFixed(3)}.`,
  ]

  return (
    <>
      <NetworkFigure
        onLayer={setStage}
        caption="Select a layer. How does the first input affect it?"
        values={values}
        stage={stage}
      />
      <div className="learn-controls">
        <LabRange
          action={
            <LabReset
              onReset={() => {
                setInput(firstInput)
                setStage(0)
              }}
            />
          }
          label="First input"
          value={input}
          min={0}
          max={1}
          step={0.05}
          onChange={(next) => {
            setInput(next)
          }}
        />
        <div className="learn-lab-actions">
          <Button
            size="icon"
            variant="outline"
            aria-label="Previous forward step"
            title="Previous forward step"
            disabled={!hydrated || stage === 0}
            onClick={() => setStage(stage - 1)}
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          <span>
            {stage + 1} of {steps.length} · {steps[stage]}
          </span>
          <Button
            size="icon"
            variant="outline"
            aria-label="Next forward step"
            title="Next forward step"
            disabled={!hydrated || stage === steps.length - 1}
            onClick={() => setStage(stage + 1)}
          >
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
        <p className="learn-lab-message" role="status">
          {detail[stage]}
        </p>
      </div>
    </>
  )
}
