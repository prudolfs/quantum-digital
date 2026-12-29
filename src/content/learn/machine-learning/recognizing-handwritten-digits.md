## Perceptrons and sigmoid units

A perceptron outputs `1` when the weighted sum of its inputs plus a bias is positive, and `0` otherwise. Its decision boundary is a hyperplane. A single perceptron can implement AND or OR, while XOR needs a nonlinear combination of several units. A sigmoid replaces the abrupt threshold with a smooth response:

$$
z = w^{\mathsf T}x + b, \qquad \sigma(z) = \frac{1}{1 + e^{-z}}.
$$

A network combines affine layers with nonlinear activations. Without the nonlinearities, several affine layers would collapse to one. The example uses `64` inputs from an `8×8` grayscale image, `32` hidden sigmoid units, and `10` output scores. Apply sigmoid to each score for the squared-error exercise. Pick the class with the highest activation. The [next training experiment](/learn/machine-learning/improving-learning) switches to softmax cross-entropy for mutually exclusive classes.

## Gradient descent on batches

A loss measures the difference between predictions and known labels. With one-hot labels, the squared-error objective is half the sum of squared output errors, averaged over examples. The gradient points in the direction of steepest local increase. Subtract a learning-rate-scaled gradient to take a descent step. Stochastic gradient descent estimates that gradient from a mini-batch. Shuffle the training examples each epoch and include the short final batch. [The backpropagation example](/learn/machine-learning/digit-classifier-backpropagation) computes all the gradients for a batch together.

Train on the training set and use validation to monitor progress. Compare accuracy with a majority-class baseline estimated from training labels. Keep the test split for final evaluation after choosing the model and its training settings.

<!-- learn:experiment recognizing-handwritten-digits -->

## Example · Train a small digit classifier

Save as `train_digits.py` and run `python train_digits.py`. It uses the two helpers listed in the [setup instructions](/learn/machine-learning/recognizing-handwritten-digits#run-the-examples). Watch validation accuracy over `25` epochs. Try changing the learning rate or hidden width and compare the validation curves.

<!-- learn:experiment batch-tail -->

```python
# train_digits.py
import numpy as np

from digits_data import digit_splits
from network import backward, forward, initialize, minibatches, sigmoid, sgd_step


def digit_loss(logits, labels):
    output = sigmoid(logits)
    target = np.eye(10)[labels]
    error = output - target
    loss = np.square(error).sum() / (2 * len(labels))
    delta = error * output * (1.0 - output) / len(labels)
    return loss, delta


def accuracy(layers, features, labels):
    logits = forward(layers, features)[-1]
    return np.mean(logits.argmax(axis=1) == labels)


def main():
    (x_train, y_train), (x_val, y_val), _ = digit_splits()
    rng = np.random.default_rng(42)
    layers = initialize((64, 32, 10), rng)
    majority = np.bincount(y_train).argmax()
    print(f"Majority baseline: {np.mean(y_val == majority):.1%}")

    for epoch in range(1, 26):
        for x_batch, y_batch in minibatches(x_train, y_train, 32, rng):
            values = forward(layers, x_batch)
            _, delta = digit_loss(values[-1], y_batch)
            gradients = backward(layers, values, delta)
            layers = sgd_step(layers, gradients, learning_rate=0.8)

        if epoch == 1 or epoch % 5 == 0:
            loss, _ = digit_loss(forward(layers, x_train)[-1], y_train)
            print(f"{epoch:2d}  loss={loss:.4f}  validation={accuracy(layers, x_val, y_val):.1%}")


if __name__ == "__main__":
    main()
```

## Run the examples

Create a scratch directory with a Python 3.13 virtual environment. The examples were tested on CPU with NumPy 2.5.5, scikit-learn 1.10.0, and, for the [convolutional network](/learn/machine-learning/convolutional-networks), PyTorch 2.16.0. [PyTorch installation guide](https://pytorch.org/get-started/locally/)

```sh
python3.13 -m venv .venv
source .venv/bin/activate
python -m pip install numpy scikit-learn
# For the convolutional network
python -m pip install torch
```

Save the helper below as `digits_data.py` and the complete [backpropagation example](/learn/machine-learning/digit-classifier-backpropagation#example-check-backpropagation-with-finite-differences) as `network.py`. Put the lesson scripts alongside them. Each example names its file. The handwritten-digit examples use the same local dataset and split.

These examples use the `8×8` handwritten digits bundled with scikit-learn. The images are smaller than the `28×28` images in MNIST, so training runs quickly without a separate download. The resulting scores describe this dataset. [scikit-learn digits dataset](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html)

```python
# digits_data.py
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split


def digit_splits():
    digits = load_digits()
    x = digits.data.astype(np.float64) / 16.0
    y = digits.target.astype(np.int64)
    x_pool, x_test, y_pool, y_test = train_test_split(
        x, y, test_size=0.20, random_state=42, stratify=y
    )
    x_train, x_val, y_train, y_val = train_test_split(
        x_pool, y_pool, test_size=0.25, random_state=43, stratify=y_pool
    )
    return (x_train, y_train), (x_val, y_val), (x_test, y_test)
```

## Related lessons

- Trace one update in the two-input example before working with a mini-batch. [Train and test a small neural network](/learn/machine-learning/train-a-small-network)
- Use the threshold lab to review how a weighted score becomes a decision. [How a perceptron makes a decision](/learn/machine-learning/perceptron)

## Attribution

Adapted from Michael A. Nielsen’s [Neural Networks and Deep Learning](https://web.archive.org/web/20250831152854/http://neuralnetworksanddeeplearning.com), with condensed explanations and updated Python examples. This adaptation is shared under [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/).
