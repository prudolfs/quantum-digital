import { useId, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  defaultThreshold,
  PerceptronFigure,
  sampleScore,
} from './perceptron-figure'

export default function PerceptronControls() {
  const [threshold, setThreshold] = useState(defaultThreshold)
  const id = useId()
  const predicted = Number(sampleScore >= threshold)

  return (
    <>
      <PerceptronFigure threshold={threshold} />
      <div className="learn-controls">
        <label htmlFor={id}>
          Threshold <span aria-hidden="true">{threshold.toFixed(2)}</span>
        </label>
        <div className="learn-slider-row">
          <input
            id={id}
            className="learn-range"
            type="range"
            min={0.3}
            max={0.75}
            step={0.01}
            value={threshold}
            onChange={(event) =>
              setThreshold(event.currentTarget.valueAsNumber)
            }
          />
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="Reset threshold"
            title="Reset threshold"
            onClick={() => setThreshold(defaultThreshold)}
          >
            <RotateCcw aria-hidden="true" />
          </Button>
        </div>
        <div className="learn-readout" role="status">
          <span>Sample A score {sampleScore.toFixed(2)}</span>
          <span>Predicted class {predicted}</span>
        </div>
      </div>
    </>
  )
}
