## Gradients multiply through depth

The gradient flowing to an early layer depends on a product of Jacobians. In a chain with one sigmoid unit per layer, each factor contains a weight times $\sigma'(z)$. Sigmoid’s derivative peaks at $1/4$ and gets smaller in either saturated tail. Repeated contractions make early layers learn slowly. Repeated expansion in some directions can produce exploding gradients. In a wide network the product acts differently along different directions, so an average norm can hide substantial variation. [Glorot and Bengio](https://proceedings.mlr.press/v9/glorot10a.html)

Useful measurements include activation RMS, the fraction of ReLUs at zero, gradient RMS, and the size of updates relative to the parameters. Record them for early, middle, and late layers on a small batch. Monitor both for NaNs and for signals that shrink by orders of magnitude.

<!-- learn:experiment training-deep-networks -->

## Initialization, normalization, and shortcuts

ReLU with fan-in-aware initialization often preserves activation and gradient scale better than a long chain of sigmoid layers. Normalization changes how signals travel through a layer. Batch normalization estimates statistics across a mini-batch during training and usually uses running estimates during inference. Layer normalization computes statistics over designated features of each sample and uses the same normalization rule in both modes. [He initialization](https://arxiv.org/abs/1502.01852) · [Batch normalization](https://arxiv.org/abs/1502.03167) · [Layer normalization](https://arxiv.org/abs/1607.06450)

A residual block computes $x + F(x)$, so its local derivative includes the identity term in addition to the branch derivative. That gives gradients a direct path through many blocks. Residual branch scale still matters. For exploding gradients, clipping the global gradient norm limits the size of a single update. Review learning rate, initialization, and loss scaling when clipping happens continually. Stable gradients address signal propagation. Poor labels, an unsuitable architecture, or a distribution shift can still limit learning. [Deep residual learning](https://arxiv.org/abs/1512.03385)

<!-- learn:experiment residual-path -->

## Example · Trace gradient scale through depth

Save as `gradient_depth.py` and run `python gradient_depth.py`. It backpropagates the same random probe through three untrained networks. The fractional residual branch scale is the reciprocal of depth. Try increasing depth and compare the input and output gradient RMS at initialization.

```python
# gradient_depth.py
import numpy as np


def activation_and_slope(z, kind):
    if kind == "sigmoid":
        a = np.exp(-np.logaddexp(0.0, -z))
        return a, a * (1.0 - a)
    return np.maximum(z, 0.0), z > 0.0


def rms(array):
    return float(np.sqrt(np.mean(np.square(array))))


def gradient_profile(x, probe, depth, kind, residual=False):
    width = x.shape[1]
    rng = np.random.default_rng(19)
    weight_scale = np.sqrt((1.0 if kind == "sigmoid" else 2.0) / width)
    branch_scale = 1.0 / depth if residual else 1.0
    cache = []
    a = x
    for _ in range(depth):
        w = rng.normal(0.0, weight_scale, size=(width, width))
        branch, slope = activation_and_slope(a @ w, kind)
        cache.append((w, slope))
        a = a + branch_scale * branch if residual else branch

    gradient = probe
    sizes = [rms(gradient)]
    for w, slope in reversed(cache):
        through_branch = (branch_scale * gradient * slope) @ w.T
        gradient = gradient + through_branch if residual else through_branch
        sizes.append(rms(gradient))
    return np.array(sizes[::-1]), rms(a)


def main():
    rng = np.random.default_rng(25)
    x = rng.normal(size=(16, 48))
    probe = rng.normal(size=x.shape)
    depth = 24

    print("network           input grad    middle grad  output grad    output RMS")
    for name, kind, residual in (
        ("sigmoid", "sigmoid", False),
        ("ReLU", "relu", False),
        ("residual ReLU", "relu", True),
    ):
        profile, output_rms = gradient_profile(x, probe, depth, kind, residual)
        print(f"{name:16s}  {profile[0]:10.2e}    {profile[depth // 2]:10.2e}  "
              f"{profile[-1]:10.2e}    {output_rms:10.2e}")


if __name__ == "__main__":
    main()
```

## Example setup

Use the [Python practice environment](/learn/machine-learning/recognizing-handwritten-digits#run-the-examples). This script runs with NumPy.

## Related lessons

- Review the single-layer gradient calculation before tracing what happens across many layers. [Backpropagation](/learn/machine-learning/digit-classifier-backpropagation)

## Attribution

Adapted from Michael A. Nielsen’s [Neural Networks and Deep Learning](https://web.archive.org/web/20250831152854/http://neuralnetworksanddeeplearning.com), with condensed explanations and updated Python examples. This adaptation is shared under [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/).
