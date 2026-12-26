export const firstInput = 0.65
export const secondInput = 0.45
export const target = 1

export const sigmoid = (value: number) => 1 / (1 + Math.exp(-value))
export const squaredError = (prediction: number, expected: number) =>
  (prediction - expected) ** 2

export const initialWeight = 0.6

export function forward(input = firstInput, firstWeight = initialWeight) {
  const z1 = firstWeight * input + 0.4 * secondInput - 0.5
  const z2 = -0.4 * input + 0.8 * secondInput + 0.1
  const h1 = sigmoid(z1)
  const h2 = sigmoid(z2)
  const outputSum = 0.9 * h1 - 0.7 * h2 + 0.15
  const prediction = sigmoid(outputSum)
  return { input, z1, z2, h1, h2, outputSum, prediction }
}

export function gradientTrace() {
  const { h1, prediction } = forward()
  const lossToOutput = 2 * (prediction - target)
  const lossToOutputSum = lossToOutput * prediction * (1 - prediction)
  const lossToFirstHidden = lossToOutputSum * 0.9
  const lossToFirstHiddenSum = lossToFirstHidden * h1 * (1 - h1)
  return {
    lossToOutput,
    lossToOutputSum,
    lossToFirstHidden,
    lossToFirstHiddenSum,
    weightGradient: lossToFirstHiddenSum * firstInput,
  }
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
