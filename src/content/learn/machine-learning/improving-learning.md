## Cross-entropy and softmax

With a sigmoid output and squared error, the gradient contains $\sigma'(z)$. A confident wrong answer can have a tiny derivative because the sigmoid is saturated. Binary cross-entropy with logits simplifies the output gradient to $\sigma(z)-y$. Use it for binary tasks or independent labels.

For digits, exactly one class is correct. Softmax normalizes the logits across classes. The loss is the negative log-probability of the observed class, and the per-example logit gradient is $p - \operatorname{onehot}(y)$. Computing log-probabilities directly after subtracting the row maximum avoids overflow and avoids taking the logarithm of a rounded zero. Average the output gradient over the batch. In PyTorch, pass raw logits and integer class indices to `CrossEntropyLoss`. [PyTorch CrossEntropyLoss](https://docs.pytorch.org/docs/2.16/generated/torch.nn.CrossEntropyLoss.html)

## Overfitting and regularization

If training loss keeps falling while validation loss rises, the network may be fitting details peculiar to the training set. Try more representative data, data augmentation on training examples, early stopping, a smaller model, or a stronger regularizer. Keep the validation and test examples separate before augmentation or fitted preprocessing. Track both validation loss and accuracy. A model can keep the same accuracy while becoming more confident in its wrong answers.

An L2 penalty $\lambda \sum_l \lVert W_l\rVert_F^2/2$ adds $\lambda W_l$ to the weight gradient. L1 adds a penalty proportional to absolute magnitude and can encourage sparse weights. Inverted dropout randomly zeros activations during training and scales the survivors by $1/(1-p)$, so evaluation can use the full network unchanged. Use the validation set to choose the penalty or dropout probability. [PyTorch dropout](https://docs.pytorch.org/docs/2.16/generated/torch.nn.functional.dropout.html)

<!-- learn:experiment improving-learning -->

## Initialization and optimization

The [digit classifier](/learn/machine-learning/digit-classifier-backpropagation) scales the initial weight standard deviation by the number of inputs to a unit. Glorot initialization also considers outgoing fan size. For ReLU, He initialization uses a weight variance of $2/\mathrm{fan\_in}$ under its assumptions. ReLU is cheap and avoids sigmoid saturation on its positive half. Leaky ReLU leaves a small slope on its negative half. Sigmoid remains useful for binary probabilities and gates. [Glorot and Bengio](https://proceedings.mlr.press/v9/glorot10a.html) · [He initialization](https://arxiv.org/abs/1502.01852)

Start with a learning rate that makes training loss fall on a small run. Tune weight decay, batch size, and width using a fixed validation split, then repeat important comparisons with more than one seed. Momentum averages recent gradient directions. Adam adapts updates using running first and second moments. AdamW applies decay separately from the adaptive gradient update. For plain SGD, the L2 update used here multiplies the old weights by $1-\eta\lambda$ before subtracting the data-gradient step. [Decoupled weight decay](https://arxiv.org/abs/1711.05101) · [PyTorch AdamW](https://docs.pytorch.org/docs/2.16/generated/torch.optim.AdamW.html)

## Example · Compare L2 penalties on limited data

Save as `regularize_digits.py` and run `python regularize_digits.py`. Each run sees the same `12` examples per class, initialization, and mini-batch order. Compare final training and validation loss. Choose a checkpoint by validation loss, then evaluate the selected checkpoint on the test split.

In the tested run, the strongest penalty narrows the gap between training and validation loss while increasing both losses. Validation selects the unpenalized model for this short training schedule.

```python
# regularize_digits.py
import numpy as np

from digits_data import digit_splits
from network import backward, forward, initialize, minibatches, sgd_step


def cross_entropy(logits, labels):
    shifted = logits - logits.max(axis=1, keepdims=True)
    log_probabilities = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
    rows = np.arange(len(labels))
    loss = -log_probabilities[rows, labels].mean()

    delta = np.exp(log_probabilities)
    delta[rows, labels] -= 1.0
    return float(loss), delta / len(labels)


def loss_at(layers, x, y):
    return cross_entropy(forward(layers, x)[-1], y)[0]


def fit(train, validation, penalty):
    x, y = train
    rng = np.random.default_rng(42)
    layers = initialize((64, 96, 10), rng)
    best = (loss_at(layers, *validation), 0, layers)

    for epoch in range(1, 81):
        for x_batch, y_batch in minibatches(x, y, 24, rng):
            values = forward(layers, x_batch)
            _, delta = cross_entropy(values[-1], y_batch)
            gradients = backward(layers, values, delta)
            layers = sgd_step(layers, gradients, learning_rate=0.45, l2=penalty)
        validation_loss = loss_at(layers, *validation)
        if validation_loss < best[0]:
            best = (validation_loss, epoch, layers)

    print(
        f"L2={penalty:g}  final train={loss_at(layers, x, y):.3f}  "
        f"final validation={validation_loss:.3f}  best epoch={best[1]}"
    )
    return best


def main():
    (x, y), validation, (x_test, y_test) = digit_splits()
    rng = np.random.default_rng(15)
    small = np.concatenate([
        rng.choice(np.flatnonzero(y == label), size=12, replace=False)
        for label in np.unique(y)
    ])
    train = (x[small], y[small])
    penalties = (0.0, 0.003, 0.02)
    runs = [fit(train, validation, penalty) for penalty in penalties]
    winner = min(range(len(runs)), key=lambda index: runs[index][0])
    _, epoch, model = runs[winner]
    predictions = forward(model, x_test)[-1].argmax(axis=1)
    print(f"Selected L2={penalties[winner]:g}, epoch {epoch}; test accuracy={np.mean(predictions == y_test):.1%}")


if __name__ == "__main__":
    main()
```

## Compare logit shifts

Return to the loss function. A shared shift changes the raw scores but cancels out when the probabilities are normalized.

<!-- learn:experiment softmax-offset -->

## Example setup

Use the [shared practice project and digits data](/learn/machine-learning/recognizing-handwritten-digits#run-the-examples) and copy the [network helper](/learn/machine-learning/digit-classifier-backpropagation#example-check-backpropagation-with-finite-differences) into the same directory.

## Related lessons

- Use the validation lab to practice choosing a checkpoint before revealing the test result. [Check whether learning generalizes](/learn/machine-learning/generalization)
- Review the relationship between the update size and the slope. [Take a gradient descent step](/learn/machine-learning/gradient-descent)

## Attribution

Adapted from Michael A. Nielsen’s [Neural Networks and Deep Learning](https://web.archive.org/web/20250831152854/http://neuralnetworksanddeeplearning.com), with condensed explanations and updated Python examples. This adaptation is shared under [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/).
