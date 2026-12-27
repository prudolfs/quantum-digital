import { expect, test } from 'vitest'
import {
  backward,
  evaluateNetwork,
  initialParameters,
  squaredError,
} from './network'
import {
  buildCheckpoints,
  evaluateTestSet,
  firstTrainingUpdate,
} from './network-training'

test('all nine gradients agree with a finite-difference check on a training example', () => {
  const x1 = 0.48
  const x2 = 0.4
  const target = 0
  const parameters = initialParameters
  const trace = evaluateNetwork(parameters, x1, x2)
  const { gradients } = backward(parameters, trace, target)
  const epsilon = 0.00001
  for (const unit of ['firstHidden', 'secondHidden', 'output'] as const) {
    for (const index of [0, 1, 2] as const) {
      const lower = [...parameters[unit]] as [number, number, number]
      const upper = [...parameters[unit]] as [number, number, number]
      lower[index] -= epsilon
      upper[index] += epsilon
      const low = evaluateNetwork(
        { ...parameters, [unit]: lower },
        x1,
        x2,
      ).prediction
      const high = evaluateNetwork(
        { ...parameters, [unit]: upper },
        x1,
        x2,
      ).prediction
      const slope =
        (squaredError(high, target) - squaredError(low, target)) / (2 * epsilon)
      expect(gradients[unit][index]).toBeCloseTo(slope, 7)
    }
  }
})

test('the worked example and selected checkpoint match the published values', () => {
  const update = firstTrainingUpdate()
  expect(update.before.prediction).toBeCloseTo(0.55746, 5)
  expect(update.beforeLoss).toBeCloseTo(0.19584, 5)
  expect(update.gradient).toBeCloseTo(-0.03189, 5)
  expect(update.updatedWeight).toBeCloseTo(0.61595, 5)
  expect(update.after.prediction).toBeCloseTo(0.60269, 5)
  expect(update.afterLoss).toBeCloseTo(0.15786, 5)

  const checkpoints = buildCheckpoints()
  const best = checkpoints.reduce((winner, point) =>
    point.validationLoss < winner.validationLoss ? point : winner,
  )
  expect(best.epoch).toBe(200)
  expect(best.trainingLoss).toBeCloseTo(0.0099, 5)
  expect(best.validationLoss).toBeCloseTo(0.0561, 5)
  const heldOut = evaluateTestSet(best.parameters)
  expect(heldOut.meanLoss).toBeCloseTo(0.06297, 5)
  expect(heldOut.correct).toBe(5)
  expect(
    heldOut.rows.find((row) => row.predictedClass !== row.expected),
  ).toMatchObject({
    accuracy: 0.47,
    confidence: 0.54,
    expected: 1,
    predictedClass: 0,
  })
  expect(buildCheckpoints()).toEqual(checkpoints)
})
