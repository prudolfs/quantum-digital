## The four equations

Store one example per row. For layer $l$, let $A_{l-1}$ have shape `(batch, inputs)`, $W_l$ shape `(inputs, units)`, and $b_l$ shape `(units,)`. The affine computation is $Z_l = A_{l-1}W_l + b_l$. A hidden layer applies $A_l=\sigma(Z_l)$. The code returns linear scores $Z_L$ for the final layer, so the loss can choose how to interpret them.

With an elementwise output activation $A_L=f(Z_L)$, the output error is $\delta_L = \nabla_{A_L}J \odot f'(Z_L)$, where $\odot$ multiplies element by element. Each earlier hidden error is $\delta_l = (\delta_{l+1} W_{l+1}^{\mathsf T}) \odot \sigma'(Z_l)$. For every layer, the weight gradient is $A_{l-1}^{\mathsf T}\delta_l$ and the bias gradient is $\sum_i\delta_{l,i}$, a sum over batch rows.

The chain rule gives the hidden error by multiplying the downstream error by the transpose of the next weight matrix, then applying the local derivative. A weight scales one incoming activation, so its gradient sums products of that activation and the error for its destination unit. A bias affects every row directly, which gives the row sum. Divide by the batch size once, in the loss derivative used here.

## Why reverse mode is fast

Backpropagation reuses stored activations from one forward pass and propagates one vector of sensitivities per layer. A finite-difference gradient needs two evaluations per parameter for central differences. Use that approach on a tiny case to check your implementation. Frameworks generalize this reverse pass to a computation graph and add contributions wherever a value has several downstream uses. [PyTorch autograd mechanics](https://docs.pytorch.org/docs/2.16/notes/autograd.html)

<!-- learn:experiment digit-classifier-backpropagation -->

## Example · Check backpropagation with finite differences

Save as `network.py` and run `python network.py`. It checks every weight and bias of a tiny network, then serves as the shared implementation for [training the digit classifier](/learn/machine-learning/recognizing-handwritten-digits) and [improving its predictions](/learn/machine-learning/improving-learning). Initialization uses an explicit random generator and fan-aware weights. [NumPy random generator](https://numpy.org/doc/stable/reference/random/generator.html)

```python
# network.py
import numpy as np


def sigmoid(z):
    return np.exp(-np.logaddexp(0.0, -z))


def initialize(widths, rng):
    return [
        (rng.normal(0.0, np.sqrt(2.0 / (n_in + n_out)), (n_in, n_out)), np.zeros(n_out))
        for n_in, n_out in zip(widths, widths[1:])
    ]


def forward(layers, x):
    values = [x]
    for index, (weights, bias) in enumerate(layers):
        z = values[-1] @ weights + bias
        values.append(z if index == len(layers) - 1 else sigmoid(z))
    return values


def backward(layers, values, output_delta):
    delta = output_delta
    gradients = []
    for index in reversed(range(len(layers))):
        weights, _ = layers[index]
        activation = values[index]
        gradients.append((activation.T @ delta, delta.sum(axis=0)))
        if index > 0:
            delta = (delta @ weights.T) * activation * (1.0 - activation)
    return gradients[::-1]


def sgd_step(layers, gradients, learning_rate, l2=0.0):
    return [
        (weights - learning_rate * (dw + l2 * weights), bias - learning_rate * db)
        for (weights, bias), (dw, db) in zip(layers, gradients, strict=True)
    ]


def minibatches(x, y, batch_size, rng):
    order = rng.permutation(len(x))
    for start in range(0, len(order), batch_size):
        batch = order[start : start + batch_size]
        yield x[batch], y[batch]


def check_gradients():
    rng = np.random.default_rng(12)
    layers = initialize((3, 4, 2), rng)
    x = rng.normal(size=(5, 3))
    target = np.eye(2)[[0, 1, 1, 0, 1]]
    values = forward(layers, x)
    output = sigmoid(values[-1])
    delta = (output - target) * output * (1.0 - output) / len(x)
    analytical = backward(layers, values, delta)

    def loss(model):
        error = sigmoid(forward(model, x)[-1]) - target
        return float(np.square(error).sum() / (2 * len(x)))

    epsilon = 1e-5
    max_error = 0.0
    for layer_index, (layer, grads) in enumerate(zip(layers, analytical, strict=True)):
        for parameter_index, (parameter, gradient) in enumerate(zip(layer, grads, strict=True)):
            estimate = np.empty_like(parameter)
            for coordinate in np.ndindex(parameter.shape):
                direction = np.zeros_like(parameter)
                direction[coordinate] = epsilon

                def shifted(sign):
                    replacement = list(layer)
                    replacement[parameter_index] = parameter + sign * direction
                    model = layers.copy()
                    model[layer_index] = tuple(replacement)
                    return model

                estimate[coordinate] = (loss(shifted(1.0)) - loss(shifted(-1.0))) / (2 * epsilon)

            np.testing.assert_allclose(gradient, estimate, atol=1e-8, rtol=1e-5)
            max_error = max(max_error, float(np.max(np.abs(gradient - estimate))))

    print(f"Maximum absolute gradient error: {max_error:.2e}")


if __name__ == "__main__":
    check_gradients()
```

## Example setup

Use the [Python practice environment](/learn/machine-learning/recognizing-handwritten-digits#run-the-examples). This script runs with NumPy.

## Related lessons

- Trace one gradient by hand before scaling the same calculation to a batch. [Follow the gradient backward](/learn/machine-learning/backpropagation)
- Review the quantities that the forward pass stores for the reverse pass. [Follow a prediction through a network](/learn/machine-learning/forward-propagation)

## Attribution

Adapted from Michael A. Nielsen’s [Neural Networks and Deep Learning](https://web.archive.org/web/20250831152854/http://neuralnetworksanddeeplearning.com), with condensed explanations and updated Python examples. This adaptation is shared under [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/).
