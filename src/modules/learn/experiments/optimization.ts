import { squaredError } from './network'

export const quadraticLoss = (weight: number) => (weight - 2) ** 2
export const quadraticSlope = (weight: number) => 2 * (weight - 2)
export const gradientStep = (weight: number, rate: number) =>
  weight - rate * quadraticSlope(weight)

function samples(signal: number, nuisance: number) {
  return [-signal, signal].flatMap((x) =>
    [-nuisance, nuisance].map((z) => ({ x, z, target: 1.2 * x })),
  )
}

const training = samples(1, 0.3).map((sample) => ({
  ...sample,
  target: sample.target + 3 * sample.z,
}))
const validation = samples(0.9, 0.29)
const test = samples(0.8, 0.31)

export function trainingRun(rate = 0.3) {
  let weightX = 0
  let weightZ = 0
  const predict = (x: number, z: number) => weightX * x + weightZ * z
  const meanLoss = (split: typeof training) =>
    split.reduce(
      (total, { x, z, target }) => total + squaredError(predict(x, z), target),
      0,
    ) / split.length

  return Array.from({ length: 41 }, (_, epoch) => {
    const checkpoint = {
      epoch,
      train: meanLoss(training),
      validation: meanLoss(validation),
      test: meanLoss(test),
    }
    let gradientX = 0
    let gradientZ = 0
    for (const { x, z, target } of training) {
      const error = predict(x, z) - target
      gradientX += (2 * error * x) / training.length
      gradientZ += (2 * error * z) / training.length
    }
    weightX -= rate * gradientX
    weightZ -= rate * gradientZ
    return checkpoint
  })
}
