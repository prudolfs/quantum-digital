import { useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { Check, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Chart, LabRange } from './lab'
import { trainingRun } from './optimization'

const run = trainingRun()
const lastEpoch = run.length - 1

export default function GeneralizationLab() {
  const [epoch, setEpoch] = useState(0)
  const [chosen, setChosen] = useState(false)
  const hydrated = useHydrated()
  const selected = run[epoch]

  return (
    <>
      <Chart
        title="Training loss and validation loss"
        description={`At epoch ${epoch}, training loss is ${selected.train.toFixed(4)} and validation loss is ${selected.validation.toFixed(4)}.`}
        xLabel="Epoch"
        yLabel="Mean squared error"
        xRange={[0, lastEpoch]}
        yRange={[0, 2.5]}
        legend={
          <>
            <li>
              <span className="learn-key learn-key-teal" />
              Training
            </li>
            <li>
              <span className="learn-key learn-key-dashed" />
              Validation
            </li>
          </>
        }
      >
        {({ x, y, points }) => (
          <>
            <polyline
              className="learn-curve learn-curve-teal"
              points={points(run.map(({ epoch: n, train }) => [n, train]))}
            />
            <polyline
              className="learn-curve learn-curve-dashed"
              points={points(
                run.map(({ epoch: n, validation }) => [n, validation]),
              )}
            />
            <line
              className="learn-boundary"
              x1={x(epoch)}
              x2={x(epoch)}
              y1={y(0)}
              y2={y(2.5)}
            />
            <circle
              className="learn-sample-ring"
              cx={x(epoch)}
              cy={y(selected.train)}
              r={5}
            />
            <circle
              className="learn-sample-ring"
              cx={x(epoch)}
              cy={y(selected.validation)}
              r={5}
            />
          </>
        )}
      </Chart>
      <div className="learn-controls">
        <LabRange
          label="Epoch"
          min={0}
          max={lastEpoch}
          step={1}
          value={epoch}
          disabled={chosen}
          onChange={setEpoch}
        />
        <div className="learn-lab-actions">
          <Button
            size="sm"
            variant="outline"
            disabled={!hydrated}
            onClick={() => {
              if (chosen) setEpoch(0)
              setChosen(!chosen)
            }}
          >
            {chosen ? (
              <RotateCcw data-icon="inline-start" aria-hidden="true" />
            ) : (
              <Check data-icon="inline-start" aria-hidden="true" />
            )}
            {chosen ? 'Restart checkpoint choice' : 'Use this checkpoint'}
          </Button>
        </div>
        <p className="learn-readout" role="status">
          <span>Training {selected.train.toFixed(4)}</span>
          <span>Validation {selected.validation.toFixed(4)}</span>
          {chosen && <span>Held-out test {selected.test.toFixed(4)}</span>}
        </p>
      </div>
    </>
  )
}
