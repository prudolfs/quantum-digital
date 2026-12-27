export const firstInput = 0.65
export const secondInput = 0.45
export const target = 1

export const sigmoid = (value: number) => 1 / (1 + Math.exp(-value))
export const squaredError = (prediction: number, expected: number) =>
  (prediction - expected) ** 2

type Unit = readonly [firstWeight: number, secondWeight: number, bias: number]

export type NetworkParameters = {
  firstHidden: Unit
  secondHidden: Unit
  output: Unit
}

export const initialParameters: NetworkParameters = {
  firstHidden: [0.6, 0.4, -0.5],
  secondHidden: [-0.4, 0.8, 0.1],
  output: [0.9, -0.7, 0.15],
}

export const initialWeight = initialParameters.firstHidden[0]

function weightedSum([w1, w2, bias]: Unit, x1: number, x2: number) {
  return w1 * x1 + w2 * x2 + bias
}

export function evaluateNetwork(
  parameters: NetworkParameters,
  x1: number,
  x2: number,
) {
  const z1 = weightedSum(parameters.firstHidden, x1, x2)
  const z2 = weightedSum(parameters.secondHidden, x1, x2)
  const h1 = sigmoid(z1)
  const h2 = sigmoid(z2)
  const outputSum = weightedSum(parameters.output, h1, h2)
  const prediction = sigmoid(outputSum)
  return { input: x1, secondInput: x2, z1, z2, h1, h2, outputSum, prediction }
}

export function forward(input = firstInput, firstWeight = initialWeight) {
  return evaluateNetwork(
    {
      ...initialParameters,
      firstHidden: [
        firstWeight,
        initialParameters.firstHidden[1],
        initialParameters.firstHidden[2],
      ],
    },
    input,
    secondInput,
  )
}

export function backward(
  parameters: NetworkParameters,
  values: ReturnType<typeof evaluateNetwork>,
  expected: number,
) {
  const { h1, h2, prediction, input: x1, secondInput: x2 } = values
  const lossToOutput = 2 * (prediction - expected)
  const lossToOutputSum = lossToOutput * prediction * (1 - prediction)
  const lossToFirstHidden = lossToOutputSum * parameters.output[0]
  const lossToSecondHidden = lossToOutputSum * parameters.output[1]
  const lossToFirstHiddenSum = lossToFirstHidden * h1 * (1 - h1)
  const lossToSecondHiddenSum = lossToSecondHidden * h2 * (1 - h2)

  const gradients: NetworkParameters = {
    firstHidden: [
      lossToFirstHiddenSum * x1,
      lossToFirstHiddenSum * x2,
      lossToFirstHiddenSum,
    ],
    secondHidden: [
      lossToSecondHiddenSum * x1,
      lossToSecondHiddenSum * x2,
      lossToSecondHiddenSum,
    ],
    output: [lossToOutputSum * h1, lossToOutputSum * h2, lossToOutputSum],
  }

  return {
    lossToOutput,
    lossToOutputSum,
    lossToFirstHidden,
    lossToFirstHiddenSum,
    gradients,
  }
}

export function gradientTrace() {
  const trace = backward(initialParameters, forward(), target)
  return { ...trace, weightGradient: trace.gradients.firstHidden[0] }
}

export function weightLoss(weight: number) {
  return squaredError(forward(firstInput, weight).prediction, target)
}

export function weightProbe(epsilon: number) {
  const lowerWeight = initialWeight - epsilon
  const upperWeight = initialWeight + epsilon
  const lowerLoss = weightLoss(lowerWeight)
  const upperLoss = weightLoss(upperWeight)
  return {
    lowerWeight,
    upperWeight,
    lowerLoss,
    upperLoss,
    slope: (upperLoss - lowerLoss) / (2 * epsilon),
  }
}
