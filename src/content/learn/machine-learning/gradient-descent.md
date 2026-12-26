## What to observe

The curve shows the loss for a one-weight prediction problem with target 2. A prediction of `w` gives the squared loss `(w − 2)²`. It starts at weight −1 with loss 9. The slope there is −6, which means nudging the weight upward makes this loss smaller.

Take one step with the default rate of 0.20. Subtracting the rate times the slope moves the weight to **0.20** and the loss drops to **3.24**. At the next step, the slope is gentler because the weight is closer to 2.

Reset, set the rate to 1.05, and take one step. The weight crosses to **5.30**, where the loss is **10.89**. Repeating steps with this rate moves farther from the minimum on this curve. The rate controls how far the optimizer trusts the local slope.

## Read an update in code

```ts
const slope = (weight: number) => 2 * (weight - 2)
const step = (weight: number, rate: number) => weight - rate * slope(weight)

step(-1, 0.2) // about 0.20
step(-1, 1.05) // about 5.30
```

A gradient packages slopes for multiple parameters. The optimizer uses them to choose an update, just as this example uses one slope. To train the network from the forward-pass lesson, we first need to find how its loss changes with each weight.

## Further reading

- [Google Machine Learning Crash Course: Gradient descent](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent)
