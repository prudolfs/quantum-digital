## Compare a prediction with the observed result

The network predicted about `0.557` for Sample A. Suppose the observed outcome was `1`, meaning the item really did need review. The prediction still has room to improve, even though thresholding it could already give the right class. Add two more examples so we can see how a single error contributes to an overall score.

In the table, only A is editable. Move its prediction to `1` and predict what will happen to the **mean squared error** across all three rows.

<!-- learn:experiment -->

## What to observe

Sample A has a target of `1` and starts with a prediction of `0.56`, rounded from the [forward pass](/learn/machine-learning/forward-propagation) for this exercise. Prediction minus target gives an error of `−0.44`. Squaring it yields `0.1936`. A positive error of the same size would give the same squared error.

Set the prediction for A to `1`. Its squared error becomes zero, while B and C keep their errors. The mean is about `0.0417`, rather than zero, because it summarizes all three examples.

## Read the error in code

```ts
const targets = [1, 0, 1]
const predictions = [0.56, 0.25, 0.75]

const errors = predictions.map((value, i) => value - targets[i])
const meanSquaredError =
  errors.reduce((sum, error) => sum + error ** 2, 0) / errors.length
// about 0.1062
```

Because the default predictions have errors of `−0.44`, `+0.25`, and `−0.25`, their signed average would hide how far the second and third predictions miss. Squaring prevents those errors from cancelling. It also makes a miss of `0.50` contribute four times as much as a miss of `0.25`.

A loss gives training a quantity to reduce. Different tasks can choose different losses. Squared error is convenient here because the arithmetic and slope are easy to see. If the task reports a predicted class as well, accuracy answers a separate question. Two scores on the same side of a class threshold can have the same class result and different losses.

## Further reading

- [Google Machine Learning Crash Course: Loss](https://developers.google.com/machine-learning/crash-course/linear-regression/loss)
