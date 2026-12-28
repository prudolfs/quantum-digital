## Learn a practice decision

A practice app needs to choose between another review exercise and moving to the next topic. Each example has two numbers from `0` to `1`: the score on the practice exercise and the learner's reported confidence. The label is `1` for moving on and `0` for more review.

This is a synthetic dataset. We assigned label `1` when accuracy plus confidence exceeded `1`. The training code sees the individual examples and their labels. The rule is deliberately simple so you can check what the model learns and spot cases where its answer differs.

The first training example is `(0.65, 0.45) → 1`. Step through the prediction, loss and gradient. Before applying the update, predict whether the first weight will increase or decrease. Then choose a checkpoint by comparing training and validation loss. Reveal its held-out result once you have made a choice.

<!-- learn:experiment -->

## Trace one update

Use the same [two-hidden-unit network](/learn/machine-learning/forward-propagation) as before. Each hidden unit combines both input values, adds a bias, and applies a [sigmoid](/learn/machine-learning/activation-functions). The output unit does the same with the two hidden values.

For the first example, the hidden sums are `0.07` and `0.20`, giving hidden activations of `0.51749` and `0.54983`. The output is `0.55746`. At a cutoff of `0.5`, this already gives the correct class. The [squared error](/learn/machine-learning/loss-functions) still measures the gap from the target of `1`, so the loss is `0.19584`.

Follow the [gradient backward](/learn/machine-learning/backpropagation). The derivative with respect to the output sum is `−0.21835`. The output weight from the first hidden unit is `0.9`. Multiply by that weight and by the hidden sigmoid's derivative to get `−0.04907` at the first hidden sum. Multiply by the accuracy input, `0.65`, to reach the first weight's gradient of `−0.03189`.

With a learning rate of `0.5`, the [gradient descent step](/learn/machine-learning/gradient-descent) is `0.60000 − 0.5 × (−0.03189) ≈ 0.61595`. The lab traces that weight. The optimizer calculates all nine gradients from the same forward pass and updates all weights and biases together. The same example then scores `0.60269` and its loss falls to `0.15786`.

## Check a model on examples it hasn't seen

One epoch is one pass through the twelve training examples in their listed order. Each example gets its own update. The six validation examples measure how the checkpoints are doing on inputs that never update their weights. The six test examples are held back until after you choose a checkpoint. Start with [generalization](/learn/machine-learning/generalization) if you want to compare this with a run whose validation loss eventually rises.

At epoch `200` the training loss is `0.00990`, and the validation loss is `0.05610`, the lowest among the displayed checkpoints. The held-out mean loss is `0.06297` and the model gets five of six decisions right. The missed example is `(0.47, 0.54) → 1`. It sits just over the labeling boundary, but the model's score is below the classification cutoff. Six synthetic examples illustrate the workflow. They give very little evidence about performance on real readers.

The [perceptron lesson](/learn/machine-learning/perceptron) could express this dataset's rule directly with a line. The hidden layer here gives us a small network whose gradient we can trace end to end.

## Reproduce the run

Save this as `train.mjs` and run `node train.mjs`. Each row is `[accuracy, confidence, target]`. The example prints the first update, scores the same six checkpoints shown in the lab, and tests the checkpoint with the lowest validation loss.

```javascript
const train = [
  [0.65, 0.45, 1],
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
const validation = [
  [0.75, 0.49, 1],
  [0.41, 0.57, 0],
  [0.52, 0.56, 1],
  [0.49, 0.46, 0],
  [0.26, 0.73, 0],
  [0.73, 0.35, 1],
]
const test = [
  [0.88, 0.34, 1],
  [0.26, 0.65, 0],
  [0.79, 0.66, 1],
  [0.34, 0.32, 0],
  [0.47, 0.54, 1],
  [0.37, 0.52, 0],
]

// Each unit stores [first input weight, second input weight, bias].
const initial = [
  [0.6, 0.4, -0.5],
  [-0.4, 0.8, 0.1],
  [0.9, -0.7, 0.15],
]
const rate = 0.5
const sigmoid = (z) => 1 / (1 + Math.exp(-z))
const unit = ([w1, w2, bias], x1, x2) => sigmoid(w1 * x1 + w2 * x2 + bias)

function forward([firstHidden, secondHidden, output], [x1, x2]) {
  const h1 = unit(firstHidden, x1, x2)
  const h2 = unit(secondHidden, x1, x2)
  return [h1, h2, unit(output, h1, h2)]
}

function step(parameters, example) {
  const [x1, x2, target] = example
  const [h1, h2, score] = forward(parameters, example)
  const outputSlope = 2 * (score - target) * score * (1 - score)
  const firstSlope = outputSlope * parameters[2][0] * h1 * (1 - h1)
  const secondSlope = outputSlope * parameters[2][1] * h2 * (1 - h2)
  const gradients = [
    [firstSlope * x1, firstSlope * x2, firstSlope],
    [secondSlope * x1, secondSlope * x2, secondSlope],
    [outputSlope * h1, outputSlope * h2, outputSlope],
  ]
  return parameters.map((weights, unitIndex) =>
    weights.map((weight, i) => weight - rate * gradients[unitIndex][i]),
  )
}

function evaluate(parameters, examples) {
  const scores = examples.map((row) => forward(parameters, row)[2])
  const loss =
    scores.reduce((sum, score, i) => sum + (score - examples[i][2]) ** 2, 0) /
    examples.length
  const correct = scores.filter(
    (score, i) => Number(score >= 0.5) === examples[i][2],
  ).length
  return { loss, correct }
}

const firstUpdate = step(initial, train[0])
console.log('First example', {
  before: forward(initial, train[0])[2],
  after: forward(firstUpdate, train[0])[2],
  firstWeight: firstUpdate[0][0],
})
let parameters = initial
let best
for (let epoch = 0; epoch <= 200; epoch++) {
  if (epoch % 40 === 0) {
    const trainingLoss = evaluate(parameters, train).loss
    const validationLoss = evaluate(parameters, validation).loss
    console.log({ epoch, trainingLoss, validationLoss })
    if (!best || validationLoss < best.validationLoss) {
      best = { epoch, parameters, validationLoss }
    }
  }
  if (epoch < 200) parameters = train.reduce(step, parameters)
}
console.log('Held-out test', best.epoch, evaluate(best.parameters, test))
```

## Further reading

- [Michael Nielsen: Neural Networks and Deep Learning](https://web.archive.org/web/20250831152854/http://neuralnetworksanddeeplearning.com)
- [Google Machine Learning Crash Course: Dividing the original dataset](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets)
