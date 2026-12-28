## Turn a score into an output

In the perceptron lesson, the weighted score of `0.57` crossed the `0.50` threshold. Subtract the threshold first and you get `0.07`. Now the decision is whether the adjusted score is at least zero. That last rule is the **activation**. Here it is a hard step, but a unit in a network can pass other values forward.

The chart applies three activation rules to the same adjusted score. Move **Activation input** from a negative value through zero, then compare the rules again at `1` and `2`. The horizontal axis is the score _after the bias has been added_, not one of the original features.

<!-- learn:experiment -->

## What to observe

Start at `−0.50` and move the input through zero. The hard step jumps from `0` to `1`. ReLU stays at zero on the negative side, then passes positive inputs through. Sigmoid changes smoothly and approaches `0` or `1` as the input moves farther from zero. At zero, its output is exactly `0.5`.

At a positive input of `1`, the hard step and ReLU both return `1`, while sigmoid is about `0.73`. At `2`, the hard step still returns `1`, ReLU returns `2`, and sigmoid is about `0.88`. That difference matters when a later unit receives the output as an input of its own.

## Where the input comes from

In the [perceptron lesson](/learn/machine-learning/perceptron), the weighted score for Sample A is `0.57`. The prediction is `1` when that score reaches the threshold of `0.50`. We can express the same rule by subtracting `0.50` from the score, then applying the hard step at zero. This change writes the threshold as a **bias** of `−0.50`. The activation receives `0.07` and returns `1`.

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
