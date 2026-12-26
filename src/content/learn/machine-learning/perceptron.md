## What to observe

Move the threshold from **0.50** to **0.65**. Sample A stays in the same place and keeps its score of **0.57**, but the boundary moves past it. At 0.50 the point is in class 1. At 0.65 it is in class 0.

Each axis represents one input, or _feature_. The highlighted sample has feature values 0.65 and 0.45. Multiplying them by the weights 0.6 and 0.4 gives contributions of 0.39 and 0.18. Add those contributions to get the score. The threshold is the score a point must reach to belong to class 1.

## Read the rule in code

```ts
function predict(x1: number, x2: number, threshold: number) {
  const score = 0.6 * x1 + 0.4 * x2
  return score >= threshold ? 1 : 0
}

predict(0.65, 0.45, 0.5) // 1
predict(0.65, 0.45, 0.65) // 0
```

The dashed line shows where the weighted score equals the threshold. Try moving the slider to **0.57**. Sample A lies on the boundary and still belongs to class 1 because the comparison includes equality. The next step, **0.58**, moves the point into class 0.

With the weights fixed, changing the threshold moves the line without rotating it. This is the constraint of a two-input perceptron: one straight line must separate the two classes. Training is a separate step that chooses weights and a bias from examples. Here we chose the weights in advance so we can see what changing the threshold alone does.

## Further reading

- [Cornell CS 4780: The Perceptron](https://www.cs.cornell.edu/courses/cs4780/2017sp/lectures/lecturenote03.html) describes the same boundary using a bias term and labels of −1 and +1.
