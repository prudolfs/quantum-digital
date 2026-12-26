## What to observe

Start at −0.50 and move the input through zero. The hard step jumps from 0 to 1. ReLU stays at zero on the negative side, then passes positive inputs through. Sigmoid changes smoothly and approaches 0 or 1 as the input moves farther from zero. At zero, its output is exactly 0.5.

The same input goes to all three curves. You are comparing output rules while holding the input fixed.

## Where the input comes from

In the [perceptron lesson](/learn/machine-learning/perceptron), the weighted score for Sample A is 0.57. The prediction is 1 when that score reaches the threshold of 0.50. We can express the same rule by subtracting 0.50 from the score, then applying the hard step at zero. This change writes the threshold as a **bias** of −0.50. The activation receives 0.07 and returns 1.

That separation gives each operation one job. Weights control how individual features contribute, the bias shifts the sum, and the activation turns that sum into a value another unit can consume. If every layer uses only weighted sums and biases, the stack can be reduced to a single affine transformation. Nonlinear activations let layers express relationships a single such transformation cannot.

## Read the rules in code

```ts
const hardStep = (z: number) => Number(z >= 0)
const relu = (z: number) => Math.max(0, z)
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z))

const weightedSum = 0.6 * 0.65 + 0.4 * 0.45
const z = weightedSum - 0.5
hardStep(z) // 1
sigmoid(z) // about 0.517
```

The next lesson uses sigmoid to pass a value forward through a small network. Later, its smooth slope lets us trace how a weight affects the error.

## Further reading

- [Google Machine Learning Crash Course: Activation functions](https://developers.google.com/machine-learning/crash-course/neural-networks/activation-functions)
