## What to observe

Use the same inputs and parameters as the [forward pass](/learn/machine-learning/forward-propagation). The output is about 0.557, the target is 1, and the single-example squared loss has a negative slope with respect to the output. Increasing the output a little would reduce the loss.

Follow the arrows backward to the connection from the first input to the first hidden unit. At each operation, multiply the gradient arriving from the loss by the operation's **local derivative**. That is the chain rule. If one value affects the loss along several paths, add the contributions when those paths meet. The chosen weight has one path in this network, so the trace only needs a product.

## Trace one weight

Let `p` be the prediction, `h1` the first hidden activation, and `x1` the first input. A sigmoid's local derivative can be computed from its output `s` as `s * (1 - s)`.

```ts
function firstWeightGradient(p: number, h1: number, x1: number) {
  const lossToOutput = 2 * (p - 1)
  const lossToOutputSum = lossToOutput * p * (1 - p)
  const lossToHidden = lossToOutputSum * 0.9
  const lossToHiddenSum = lossToHidden * h1 * (1 - h1)
  return lossToHiddenSum * x1
}
// About -0.031894 at the default inputs and weights.
```

The numerical check shows two probe weights on the loss curve. Moving the slider moves them equally far in each direction from 0.60. The slope of the line between the probes is the difference in their losses divided by the distance between their weights. Compare the result at perturbations of 0.50 and 0.01. The smaller perturbation gives a more local slope in this experiment.

Backpropagation computes the gradient for the current model. A [gradient descent step](/learn/machine-learning/gradient-descent) uses that gradient to change the weight. Here the gradient is negative, so a small step with a positive learning rate would increase the chosen weight.

## Further reading

- [PyTorch: Automatic differentiation with torch.autograd](https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html)
