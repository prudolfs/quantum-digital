## What to observe

Step from **Inputs** to **Hidden layer** to **Output**. The first hidden unit receives the same weighted sum and bias as the previous lesson. The second hidden unit sees the same inputs but uses different weights and a different bias, so the two units pass on different values.

At the default inputs, the first hidden sum is 0.07 and the second is 0.20. The [sigmoid rule](/learn/machine-learning/activation-functions) turns those into about 0.517 and 0.550. The output unit uses both hidden values to compute a new sum of about 0.231 and a prediction of about **0.557**. The diagram rounds its displays, while the calculation carries full precision.

Move the first input to zero, then step through again. It changes each hidden sum in a different direction because its weights have opposite signs. The output sees those changed hidden values on the same pass.

## Read the pass in code

```ts
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z))

function predict(x1: number, x2: number) {
  const h1 = sigmoid(0.6 * x1 + 0.4 * x2 - 0.5)
  const h2 = sigmoid(-0.4 * x1 + 0.8 * x2 + 0.1)
  return sigmoid(0.9 * h1 - 0.7 * h2 + 0.15)
}

predict(0.65, 0.45) // about 0.557
```

This is **forward propagation**. The inputs change the intermediate values and the prediction. The weights and biases stay fixed on each pass. If you have a known target, the next step is to measure how far the prediction is from it.

## Further reading

- [Google Machine Learning Crash Course: Neural networks and activation functions](https://developers.google.com/machine-learning/crash-course/neural-networks/activation-functions)
