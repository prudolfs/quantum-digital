// Fixed 5 × 7 glyphs, one bit per pixel. Each row is a five-bit mask.
export const digits = [
  [14, 17, 17, 17, 17, 17, 14],
  [4, 12, 4, 4, 4, 4, 14],
  [14, 17, 1, 2, 4, 8, 31],
  [30, 1, 1, 14, 1, 1, 30],
  [2, 6, 10, 18, 31, 2, 2],
  [31, 16, 16, 30, 1, 1, 30],
  [14, 16, 16, 30, 17, 17, 14],
  [31, 1, 2, 4, 8, 8, 8],
  [14, 17, 17, 14, 17, 17, 14],
  [14, 17, 17, 15, 1, 1, 14],
].map((rows) =>
  rows.flatMap((row) =>
    [16, 8, 4, 2, 1].map((bit) => Number(Boolean(row & bit))),
  ),
)

export function classify(input: number[]) {
  // Negative squared distances, normalized to sum to one.
  const scores = digits.map((glyph) =>
    Math.exp(-glyph.reduce((s, p, i) => s + (p - input[i]) ** 2, 0) / 2),
  )
  const total = scores.reduce((a, b) => a + b)
  return scores.map((score) => score / total)
}
export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
export function gradientCheck(index: number, step: number) {
  const input = [0.7, -0.4, 1],
    w = [0.8, -1.2, 0.3]
  const z = input.reduce((sum, v, i) => sum + v * w[i], 0)
  const loss = (dx: number) => (sigmoid(z + input[index] * dx) - 1) ** 2 / 2
  const output = sigmoid(z)
  return {
    loss,
    analytic: (output - 1) * output * (1 - output) * input[index],
    numeric: (loss(step) - loss(-step)) / (2 * step),
  }
}

// A nuisance feature correlates with the training labels but changes sign on validation.
const train = [
  [1, 0.8, 1],
  [0.3, 0.7, 1],
  [0.9, 0.4, 1],
  [-1, -0.8, 0],
  [-0.2, -0.4, 0],
  [-0.9, 0.1, 0],
]
const validation = [
  [0.8, -0.4, 1],
  [0.7, 0.3, 1],
  [-0.8, 0.4, 0],
  [-0.7, -0.3, 0],
]
export function fit(penalty: number) {
  let a = 0,
    b = 0
  const loss = (data: number[][]) =>
    data.reduce(
      (s, [x, y, t]) => s + Math.log1p(Math.exp((1 - 2 * t) * (a * x + b * y))),
      0,
    ) / data.length
  return Array.from({ length: 101 }, () => {
    const result = { train: loss(train), validation: loss(validation) }
    let da = penalty * a,
      db = penalty * b
    for (const [x, y, t] of train) {
      const error = (sigmoid(a * x + b * y) - t) / train.length
      da += x * error
      db += y * error
    }
    a -= da
    b -= db
    return result
  })
}
export const target = (x: number) =>
  0.35 * Math.sin(2 * Math.PI * x) + 0.15 * Math.cos(6 * Math.PI * x) + 0.2 * x
export function approximate(x: number, count: number, shift: number) {
  let y = 0
  for (let i = 0; i < count; i++) {
    const edge = (i + shift) / count
    y +=
      target((i + 0.5) / count) *
      (sigmoid(100 * (x - edge)) - sigmoid(100 * (x - edge - 1 / count)))
  }
  return y
}

const vector = <T>(fn: (i: number) => T) =>
  Array.from({ length: 16 }, (_, i) => fn(i))
export function gradients(depth: number, scale: number, relu: boolean) {
  let seed = 19
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  let x = vector(() => rand() * 2 - 1)
  const layers = Array.from({ length: depth }, () => {
    const weights = vector(() =>
      vector(() => (rand() - 0.5) * Math.sqrt(12 / 16) * scale),
    )
    x = weights.map((row) => {
      const z = row.reduce((s, w, i) => s + w * x[i], 0)
      return relu ? Math.max(0, z) : sigmoid(z)
    })
    return {
      weights,
      slopes: x.map((a) => (relu ? Number(a > 0) : a * (1 - a))),
    }
  })
  let grad = vector(() => 1)
  const rms = [1]
  for (let k = layers.length - 1; k >= 0; k--) {
    const { weights, slopes } = layers[k]
    grad = vector((i) =>
      weights.reduce((sum, row, j) => sum + row[i] * slopes[j] * grad[j], 0),
    )
    rms.unshift(Math.hypot(...grad) / 4)
  }
  return rms
}
