import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LabRange } from './lab'
import {
  defaultThreshold,
  PerceptronFigure,
  sampleScore,
} from './perceptron-figure'

export default function PerceptronControls() {
  const [threshold, setThreshold] = useState(defaultThreshold)
  const predicted = Number(sampleScore >= threshold)

  return (
    <>
      <PerceptronFigure threshold={threshold} onChange={setThreshold} />
      <div className="learn-controls">
        <LabRange
          label="Threshold"
          min={0.3}
          max={0.75}
          step={0.01}
          value={threshold}
          onChange={setThreshold}
          action={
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
          }
        />
        <div className="learn-readout" role="status">
          <span>Sample A score {sampleScore.toFixed(2)}</span>
          <span>Predicted class {predicted}</span>
        </div>
      </div>
    </>
  )
}
