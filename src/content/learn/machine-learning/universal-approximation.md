## Build a function from steps

For any continuous scalar function on the unit cube and any positive error tolerance, a sufficiently wide network with one sigmoid hidden layer and a linear readout can approximate the function uniformly. The theorem concerns existence. It gives no practical width or training recipe for an arbitrary target. Continuity and a compact domain matter for the uniform guarantee. A continuous network can approximate a jump away from its boundary, but everywhere-uniform approximation to a discontinuous step is impossible. [Cybenko’s original paper](https://aaclab.mit.edu/material/handouts/universalapproximation-1989.pdf)

In one dimension, choose a threshold $t$ and a positive sharpness $k$. The unit $\sigma(k(x-t))$ rises near $t$. Subtract two such units with different thresholds to create a bump over an interval. Scale each bump by the target value in that interval and sum. Sharp transitions between nearby plateaus can still approximate a smooth curve because adjacent target values are close. Pad the outer intervals beyond the measurement domain to avoid half-height values at the endpoints.

<!-- learn:experiment universal-approximation -->

## Extend the construction

With several inputs, $\sigma(k(w^{\mathsf T}x-t))$ transitions across a hyperplane. Two parallel planes give a slab. In a constructive multilayer example, combine coordinate-wise interval indicators to localize activity to boxes. A second layer can approximate an AND of these indicators. A linear readout combines boxes and can give each output coordinate its own weights. The single-hidden-layer theorem is stronger than this particular box construction. A grid with $m$ intervals per input uses $m^d$ boxes in $d$ dimensions.

Sigmoid is one way to get the required nonlinearity. In one dimension, ReLU gives exact continuous piecewise-linear interpolation. Start with a baseline line and add a hinge $\max(0,x-t)$ at each knot, weighted by the change in slope there. For compact domains in multiple dimensions, suitable ReLU networks also give universal approximation.

<!-- learn:experiment relu-knots -->

## Example · Approximate a smooth curve

Save as `approximate.py` and run `python approximate.py`. The two approximators use the same target. Sigmoid bumps use midpoint heights. ReLU hinges use slope changes between knots. Both sets of parameters are constructed from samples of the target function.

```python
# approximate.py
import numpy as np


def target(x):
    return 0.35 * np.sin(2 * np.pi * x) + 0.15 * np.cos(6 * np.pi * x) + 0.2 * x


def sigmoid(z):
    return np.exp(-np.logaddexp(0.0, -z))


def sigmoid_bumps(x, intervals):
    step = 1.0 / intervals
    edges = np.linspace(-step / 2, 1.0 + step / 2, intervals + 2)
    heights = target((edges[:-1] + edges[1:]) / 2)
    steps = sigmoid((x[:, None] - edges[None, :]) * (10.0 / step))
    return (steps[:, :-1] - steps[:, 1:]) @ heights


def relu_hinges(x, intervals):
    knots = np.linspace(0.0, 1.0, intervals + 1)
    values = target(knots)
    slopes = np.diff(values) / np.diff(knots)
    hinges = np.maximum(0.0, x[:, None] - knots[None, 1:-1])
    return values[0] + slopes[0] * x + hinges @ np.diff(slopes)


def main():
    x = np.linspace(0.0, 1.0, 1001)
    expected = target(x)
    print("intervals  sigmoid max error  ReLU max error")
    for intervals in (8, 24, 72):
        sigmoid_error = np.max(np.abs(expected - sigmoid_bumps(x, intervals)))
        relu_error = np.max(np.abs(expected - relu_hinges(x, intervals)))
        print(f"{intervals:9d}  {sigmoid_error:17.5f}  {relu_error:14.5f}")


if __name__ == "__main__":
    main()
```

## Example setup

Use the [Python practice environment](/learn/machine-learning/recognizing-handwritten-digits#run-the-examples). This script runs with NumPy.

## Related lessons

- Compare the sigmoid and ReLU curves before combining those units into an approximator. [What an activation changes](/learn/machine-learning/activation-functions)

## Attribution

Adapted from Michael A. Nielsen’s [Neural Networks and Deep Learning](https://web.archive.org/web/20250831152854/http://neuralnetworksanddeeplearning.com), with condensed explanations and updated Python examples. This adaptation is shared under [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/).
