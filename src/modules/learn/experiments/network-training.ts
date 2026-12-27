import {
  backward,
  evaluateNetwork,
  firstInput,
  initialParameters,
  secondInput,
  squaredError,
  type NetworkParameters,
} from './network'

type Example = readonly [accuracy: number, confidence: number, target: 0 | 1]

export const learningRate = 0.5
export const checkpointEpochs = [0, 40, 80, 120, 160, 200] as const

const train: readonly Example[] = [
  [firstInput, secondInput, 1],
  [0.2, 0.25, 0],
  [0.35, 0.85, 1],
  [0.8, 0.35, 1],
  [0.9, 0.2, 1],
  [0.48, 0.4, 0],
  [0.2, 0.7, 0],
  [0.67, 0.65, 1],
  [0.78, 0.53, 1],
  [0.28, 0.39, 0],
  [0.54, 0.8, 1],
  [0.72, 0.18, 0],
]

const validation: readonly Example[] = [
  [0.75, 0.49, 1],
  [0.41, 0.57, 0],
  [0.52, 0.56, 1],
  [0.49, 0.46, 0],
  [0.26, 0.73, 0],
  [0.73, 0.35, 1],
]

const test: readonly Example[] = [
  [0.88, 0.34, 1],
  [0.26, 0.65, 0],
  [0.79, 0.66, 1],
  [0.34, 0.32, 0],
  [0.47, 0.54, 1],
  [0.37, 0.52, 0],
]

type Unit = NetworkParameters['firstHidden']

function updateUnit(weights: Unit, gradient: Unit): Unit {
  return [
    weights[0] - learningRate * gradient[0],
    weights[1] - learningRate * gradient[1],
    weights[2] - learningRate * gradient[2],
  ]
}

function updateParameters(
  parameters: NetworkParameters,
  gradients: NetworkParameters,
) {
  return {
    firstHidden: updateUnit(parameters.firstHidden, gradients.firstHidden),
    secondHidden: updateUnit(parameters.secondHidden, gradients.secondHidden),
    output: updateUnit(parameters.output, gradients.output),
  }
}

function trainExample(
  parameters: NetworkParameters,
  [accuracy, confidence, expected]: Example,
) {
  const values = evaluateNetwork(parameters, accuracy, confidence)
  return updateParameters(
    parameters,
    backward(parameters, values, expected).gradients,
  )
}

export function firstTrainingUpdate() {
  const [accuracy, confidence, expected] = train[0]
  const before = evaluateNetwork(initialParameters, accuracy, confidence)
  const trace = backward(initialParameters, before, expected)
  const parameters = updateParameters(initialParameters, trace.gradients)
  const after = evaluateNetwork(parameters, accuracy, confidence)
  return {
    expected,
    before,
    after,
    beforeLoss: squaredError(before.prediction, expected),
    afterLoss: squaredError(after.prediction, expected),
    gradient: trace.gradients.firstHidden[0],
    updatedWeight: parameters.firstHidden[0],
    lossToOutputSum: trace.lossToOutputSum,
    lossToFirstHiddenSum: trace.lossToFirstHiddenSum,
  }
}

function score(parameters: NetworkParameters, examples: readonly Example[]) {
  const rows = examples.map(([accuracy, confidence, expected]) => {
    const { prediction } = evaluateNetwork(parameters, accuracy, confidence)
    const predictedClass = prediction >= 0.5 ? 1 : 0
    return { accuracy, confidence, expected, prediction, predictedClass }
  })
  const meanLoss =
    rows.reduce(
      (sum, row) => sum + squaredError(row.prediction, row.expected),
      0,
    ) / rows.length
  const correct = rows.filter(
    (row) => row.predictedClass === row.expected,
  ).length
  return { rows, meanLoss, correct }
}

export function buildCheckpoints() {
  let parameters = initialParameters
  let epoch = 0

  return checkpointEpochs.map((checkpoint) => {
    while (epoch < checkpoint) {
      parameters = train.reduce(trainExample, parameters)
      epoch++
    }
    return {
      epoch: checkpoint,
      parameters,
      trainingLoss: score(parameters, train).meanLoss,
      validationLoss: score(parameters, validation).meanLoss,
    }
  })
}

export function evaluateTestSet(parameters: NetworkParameters) {
  return score(parameters, test)
}
