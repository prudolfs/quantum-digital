import { useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { Check, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Chart, LabRange, LabReset } from './lab'
import { trainingRun } from './optimization'

const run = trainingRun()
const lastEpoch = run.length - 1

export default function GeneralizationLab() {
  const [epoch, setEpoch] = useState(0)
  const [chosen, setChosen] = useState(false)
  const hydrated = useHydrated()
  const [rate, setRate] = useState(0.1)
  const comparison = trainingRun(rate)
  const selected = run[epoch]

  return (
    <>
      <Chart
        title="Scrub both runs to find the best checkpoint"
        onScrub={chosen ? undefined : (value) => setEpoch(Math.round(value))}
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
              Validation at 0.30
            </li>
            <li>
              <span className="learn-key" />
              Validation at {rate.toFixed(2)}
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
            <polyline
              className="learn-curve"
              points={points(
                comparison.map(({ epoch: n, validation }) => [n, validation]),
              )}
            />
            <rect
              fill="var(--learn-violet)"
              x={x(epoch) - 6}
              y={y(comparison[epoch].validation) - 6}
              width={12}
              height={12}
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
        <p className="learn-lab-message">
          Both runs start at zero. Change the comparison rate and find which run
          reaches its lowest validation loss first. Choose a checkpoint on the
          original run at 0.30. The square marks the comparison.
        </p>
        <LabRange
          action={
            <LabReset
              onReset={() => {
                setEpoch(0)
                setRate(0.1)
                setChosen(false)
              }}
            />
          }
          label="Comparison rate"
          min={0.05}
          max={0.65}
          step={0.05}
          value={rate}
          onChange={setRate}
          disabled={chosen}
        />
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
          <span>Comparison {comparison[epoch].validation.toFixed(4)}</span>
          <span>
            Held-out test {chosen ? selected.test.toFixed(4) : 'hidden'}
          </span>
        </p>
      </div>
    </>
  )
}
