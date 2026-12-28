## Which weight should change?

In gradient descent, we supplied a slope to the optimizer. Bring back Sample A and the network from the forward-pass lesson. This time we want the slope of the loss with respect to the connection from the first input to the first hidden unit. A change to that weight affects the hidden unit, the network output, and finally the error against the target of `1`.

Use the backward step buttons to follow those operations from the error back to the weight. Then widen the **Weight perturbation** slider. The two dots on the second chart show a separate numerical check, using two actual loss measurements near the same weight.

<!-- learn:experiment -->

## What to observe

Use the same inputs and parameters as the [forward pass](/learn/machine-learning/forward-propagation). The output is about `0.557` and the target is `1`. Moving the output a little closer to `1` lowers its squared loss, so the derivative of loss with respect to the output is negative at this point. Increasing the output a little would reduce the loss.

Follow the arrows backward to the connection from the first input to the first hidden unit. At each operation, multiply the gradient arriving from the loss by the operation's **local derivative**. That is the chain rule. If one value affects the loss along several paths, add the contributions when those paths meet. The chosen weight has one path in this network, so the trace only needs a product. In order, the affected values are the first hidden sum, the first hidden activation, the output sum, the prediction, and finally the loss. Backpropagation reads that chain in reverse.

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

The numerical check shows two probe weights on the loss curve. Moving the slider moves them equally far in each direction from `0.60`. The slope of the line between the probes is the difference in their losses divided by the distance between their weights. Compare the result at perturbations of `0.50` and `0.01`. The smaller perturbation gives a more local slope in this experiment.

Backpropagation computes the gradient for the current model. A [gradient descent step](/learn/machine-learning/gradient-descent) uses that gradient to change the weight. Here the gradient is negative, so a small step with a positive learning rate would increase the chosen weight.

## Further reading

- [PyTorch: Automatic differentiation with torch.autograd](https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html)
