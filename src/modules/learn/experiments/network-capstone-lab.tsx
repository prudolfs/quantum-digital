import { useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Chart, LabReset } from './lab'
import { LabSelect } from './lab-select'
import { initialWeight } from './network'
import { NetworkFigure } from './network-figure'
import {
  buildCheckpoints,
  evaluateTestSet,
  firstTrainingUpdate,
  learningRate,
} from './network-training'

const trace = firstTrainingUpdate()
const checkpoints = buildCheckpoints()
const checkpointOptions = checkpoints.map(({ epoch }) => ({
  value: String(epoch),
  label: `Epoch ${epoch}`,
}))
const number = (value: number) => value.toFixed(5)

const traceSteps = [
  {
    title: 'Forward pass',
    description: `Start with accuracy ${trace.before.input} and confidence ${trace.before.secondInput}. The two hidden activations combine to give a score of ${number(trace.before.prediction)}.`,
  },
  {
    title: 'Loss',
    description: `The target is ${trace.expected}. Squaring the difference between ${number(trace.before.prediction)} and ${trace.expected} gives a loss of ${number(trace.beforeLoss)}.`,
  },
  {
    title: 'Gradient',
    description: `The output-sum gradient is ${number(trace.lossToOutputSum)}. Trace it through h₁ and multiply by x₁ to get ${number(trace.gradient)} at the first weight. A small increase in that weight locally lowers this example’s loss.`,
  },
  {
    title: 'Parameter update',
    description: `Subtract ${learningRate} times the gradient. The first weight moves from ${initialWeight.toFixed(5)} to ${number(trace.updatedWeight)}. After updating all nine parameters, the same input scores ${number(trace.after.prediction)} and its loss falls to ${number(trace.afterLoss)}.`,
  },
]

function TrainingTrace() {
  const [step, setStep] = useState(0)
  const hydrated = useHydrated()
  const current = traceSteps[step]
  const backward = step === 2
  const updated = step === 3

  return (
    <section
      className="learn-capstone-section"
      aria-labelledby="learn-first-update"
    >
      <h2 id="learn-first-update">Trace the first training example</h2>
      <NetworkFigure
        caption={
          backward
            ? 'Gradient path to the first weight'
            : updated
              ? 'Prediction after the update'
              : 'Prediction before the update'
        }
        values={updated ? trace.after : trace.before}
        stage={2}
        backward={backward}
      />
      <div className="learn-lab-actions">
        <Button
          size="icon"
          variant="outline"
          aria-label="Previous trace step"
          disabled={!hydrated || step === 0}
          onClick={() => setStep(step - 1)}
        >
          <ArrowLeft aria-hidden="true" />
        </Button>
        <span>
          {step + 1} of {traceSteps.length} · {current.title}
        </span>
        <Button
          size="icon"
          variant="outline"
          aria-label="Next trace step"
          className="learn-primary-action"
          disabled={!hydrated || step === traceSteps.length - 1}
          onClick={() => setStep(step + 1)}
        >
          <ArrowRight aria-hidden="true" />
        </Button>
        <LabReset onReset={() => setStep(0)} />
      </div>
      <p className="learn-scenario-result" role="status">
        {current.description}
      </p>
    </section>
  )
}

function CheckpointTrial() {
  const hydrated = useHydrated()
  const [epoch, setEpoch] = useState('0')
  const [chosen, setChosen] = useState(false)
  const point =
    checkpoints.find((entry) => String(entry.epoch) === epoch) ?? checkpoints[0]
  const test = chosen ? evaluateTestSet(point.parameters) : null

  return (
    <section
      className="learn-capstone-section"
      aria-labelledby="learn-checkpoint-choice"
    >
      <h2 id="learn-checkpoint-choice">Choose a checkpoint, then test it</h2>
      <Chart
        title="Select a checkpoint on the loss curves"
        onScrub={
          chosen
            ? undefined
            : (n) =>
                setEpoch(
                  String(
                    checkpoints.reduce((best, p) =>
                      Math.abs(n - p.epoch) < Math.abs(n - best.epoch)
                        ? p
                        : best,
                    ).epoch,
                  ),
                )
        }
        description={`Epoch ${point.epoch}. Training loss ${number(point.trainingLoss)}. Validation loss ${number(point.validationLoss)}.`}
        xLabel="Epoch"
        yLabel="Mean squared error"
        xRange={[0, checkpoints[checkpoints.length - 1].epoch]}
        yRange={[0, 0.3]}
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
              points={points(
                checkpoints.map((entry) => [entry.epoch, entry.trainingLoss]),
              )}
            />
            <polyline
              className="learn-curve learn-curve-dashed"
              points={points(
                checkpoints.map((entry) => [entry.epoch, entry.validationLoss]),
              )}
            />
            <line
              className="learn-boundary"
              x1={x(point.epoch)}
              x2={x(point.epoch)}
              y1={y(0)}
              y2={y(0.3)}
            />
            <circle
              className="learn-sample-ring"
              cx={x(point.epoch)}
              cy={y(point.trainingLoss)}
              r={5}
            />
            <circle
              className="learn-sample-ring"
              cx={x(point.epoch)}
              cy={y(point.validationLoss)}
              r={5}
            />
          </>
        )}
      </Chart>
      <div className="learn-controls learn-capstone-controls">
        <LabSelect
          label="Checkpoint epoch"
          items={checkpointOptions}
          value={epoch}
          onChange={setEpoch}
          disabled={chosen}
        />
        <p className="learn-readout" role="status">
          <span>Training {number(point.trainingLoss)}</span>
          <span>Validation {number(point.validationLoss)}</span>
          {test && (
            <span>
              Held-out test {number(test.meanLoss)} · {test.correct} of{' '}
              {test.rows.length} correct
            </span>
          )}
        </p>
        <div className="learn-lab-actions">
          <Button
            size="sm"
            variant="outline"
            className={chosen ? undefined : 'learn-primary-action'}
            disabled={!hydrated}
            onClick={() => {
              if (chosen) setEpoch('0')
              setChosen(!chosen)
            }}
          >
            {chosen ? (
              <RotateCcw data-icon="inline-start" aria-hidden="true" />
            ) : (
              <Check data-icon="inline-start" aria-hidden="true" />
            )}
            <span>
              {chosen ? 'Restart checkpoint choice' : 'Reveal held-out test'}
            </span>
          </Button>
          <LabReset
            onReset={() => {
              setChosen(false)
              setEpoch('0')
            }}
          />
        </div>
      </div>
      {test && (
        <table className="learn-lab-table learn-capstone-table">
          <caption>Held-out predictions at epoch {point.epoch}</caption>
          <thead>
            <tr>
              <th scope="col">Accuracy, confidence</th>
              <th scope="col">Target</th>
              <th scope="col">Score</th>
              <th scope="col">Class</th>
            </tr>
          </thead>
          <tbody>
            {test.rows.map((row) => (
              <tr key={`${row.accuracy}-${row.confidence}`}>
                <td>
                  {row.accuracy.toFixed(2)}, {row.confidence.toFixed(2)}
                </td>
                <td>{row.expected}</td>
                <td>{number(row.prediction)}</td>
                <td>
                  {row.predictedClass}
                  {row.predictedClass !== row.expected && (
                    <small className="learn-capstone-miss">Miss</small>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

export default function NetworkCapstoneLab() {
  return (
    <div className="learn-capstone-lab">
      <TrainingTrace />
      <CheckpointTrial />
    </div>
  )
}
