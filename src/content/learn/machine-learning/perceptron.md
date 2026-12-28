## One sample, two measurements

Imagine deciding whether an item needs a manual review using two scores scaled from `0` to `1`. Each score is a _feature_, and each axis in the plot is one of those features. For Sample A the values are `0.65` and `0.45`. The decision rule weights the first feature by `0.6` and the second by `0.4`. The contributions are `0.39` and `0.18`, giving one combined score of `0.57`.

Which threshold would send this item to review? Before moving the slider, predict what will happen at `0.50` and `0.65`. Here class `1` means send for review, and class `0` means leave it in the normal queue.

<!-- learn:experiment -->

## What to observe

Move the threshold from `0.50` to `0.65`. Sample A stays in the same place and keeps its score of `0.57`, but the boundary moves past it. At `0.50` the point is in class `1`. At `0.65` it is in class `0`.

Every point on the dashed line has a score equal to the threshold. On the high-score side, the rule predicts class `1`. On the low-score side, it predicts class `0`. The colors and shapes show those predictions across the plot. The highlighted sample is the same observation throughout.

## Read the rule in code

```ts
function predict(x1: number, x2: number, threshold: number) {
  const score = 0.6 * x1 + 0.4 * x2
  return score >= threshold ? 1 : 0
}

predict(0.65, 0.45, 0.5) // 1
predict(0.65, 0.45, 0.65) // 0
```

The dashed line shows where the weighted score equals the threshold. Try moving the slider to `0.57`. Sample A lies on the boundary and still belongs to class `1` because the comparison includes equality. The next step, `0.58`, moves the point into class `0`.

With the weights fixed, changing the threshold moves the line without rotating it. This is the constraint of a two-input perceptron: one straight line must separate the two classes. Here the weights are fixed so you can isolate what the threshold does. In [the next lesson](/learn/machine-learning/activation-functions), you will express the same decision with a bias and compare it with rules that return a continuous value. That opens the way to passing values between units and eventually learning the weights from examples.

## Further reading

- [Cornell CS 4780: The Perceptron](https://www.cs.cornell.edu/courses/cs4780/2017sp/lectures/lecturenote03.html) describes the same boundary using a bias term and labels of `−1` and `+1`.
