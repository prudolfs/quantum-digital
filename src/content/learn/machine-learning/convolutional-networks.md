## Convolution, channels, and pooling

A dense layer gives each input pixel its own weight for each hidden unit. A convolution applies the same learned kernel at every spatial position. Nearby outputs look for the same feature in nearby places, and weight sharing reduces the number of parameters. A `3×3` convolution from `16` input channels to `32` output channels has $32(16 \cdot 3 \cdot 3 + 1)$ parameters including bias, regardless of spatial size. Frameworks usually implement the operation as cross-correlation, with the kernel used in its stored orientation. [PyTorch Conv2d](https://docs.pytorch.org/docs/2.16/generated/torch.nn.Conv2d.html)

Padding sets how the kernel sees edges. Stride sets the spacing between outputs. With kernel size $k$, padding $p$, stride $s$, and dilation `1`, each spatial dimension becomes $\lfloor (n+2p-k)/s\rfloor + 1$. Max pooling keeps the largest activation in each window and reduces resolution. Strided convolution is another way to downsample. Translation behavior can change near image boundaries or when shifts misalign with the stride or pooling windows.

The example transforms a tensor of shape `(batch, 1, 8, 8)` into `(batch, 16, 8, 8)`, then `(batch, 32, 4, 4)` after the first pool and second convolution. A second pool leaves `32` channels of `2×2` activations. Flattening feeds `128` values into a linear classifier with `10` outputs.

<!-- learn:experiment convolutional-networks -->

## Training and evaluation in PyTorch

A mini-batch loop clears old gradients, computes logits and a loss, runs backpropagation, and updates the parameters. Use `model.eval()` for evaluation behavior and `torch.inference_mode()` to avoid building an autograd graph. Both matter in a network with dropout or batch normalization. Make any shifts or rotations on training images only, with ranges that preserve the label. Compare both models on the same splits to study architectural effects. Repeatedly choosing models based on the test score turns it into another validation set. [PyTorch autograd mechanics](https://docs.pytorch.org/docs/2.16/notes/autograd.html)

For a separate MNIST experiment, use the standard training and test partitions provided by torchvision and hold validation examples out of the training partition. Keep images in `(batch, channels, height, width)` format. Two `2×2` pools on `28×28` input leave `7×7` features, so update the dense readout or add an adaptive pool. Scores from the `8×8` experiment and MNIST describe different datasets. [Torchvision MNIST](https://docs.pytorch.org/vision/stable/generated/torchvision.datasets.MNIST.html)

<!-- learn:experiment pool-dimensions -->

## From early CNNs to current architectures

Convolutional layers still offer locality and weight sharing. Residual blocks made much deeper convolutional models easier to optimize. Vision Transformers divide an image into patches and use attention to combine information across them. Attention computes content-dependent interactions. Convolution aggregates over a fixed local stencil for a given kernel and dilation. Hybrid architectures can combine these properties. [ResNet](https://arxiv.org/abs/1512.03385) · [Vision Transformer](https://arxiv.org/abs/2010.11929)

Recurrent networks, including LSTMs, carry state across a sequence. Deep belief networks learn a generative model through stacked layers. Transformers use attention to connect positions without recurrent state updates inside a layer. Pretrained encoders can be reused as feature extractors or fine-tuned for a new task. Compare architectures against the data, compute budget, and evaluation metric of the task. [Attention Is All You Need](https://arxiv.org/abs/1706.03762)

## Example · Train a small CNN

Install PyTorch as described in the [setup instructions](/learn/machine-learning/recognizing-handwritten-digits#run-the-examples). Save as `train_cnn.py` and run `python train_cnn.py`. The model uses a fixed `12`-epoch budget and AdamW. It reports validation accuracy while training and tests the final model once. The seed fixes the data order and model initialization for this experiment. [PyTorch AdamW](https://docs.pytorch.org/docs/2.16/generated/torch.optim.AdamW.html)

```python
# train_cnn.py
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

from digits_data import digit_splits


def images_as_tensors(split):
    x, y = split
    images = torch.from_numpy(x).to(torch.float32).reshape(-1, 1, 8, 8)
    labels = torch.from_numpy(y).to(torch.long)
    return TensorDataset(images, labels)


def create_model():
    return nn.Sequential(
        nn.Conv2d(1, 16, kernel_size=3, padding=1),
        nn.ReLU(),
        nn.MaxPool2d(2),
        nn.Conv2d(16, 32, kernel_size=3, padding=1),
        nn.ReLU(),
        nn.MaxPool2d(2),
        nn.Flatten(),
        nn.Dropout(p=0.15),
        nn.Linear(32 * 2 * 2, 10),
    )


def train_epoch(model, batches, optimizer, loss_fn):
    model.train()
    total_loss = 0.0
    count = 0
    for images, labels in batches:
        optimizer.zero_grad(set_to_none=True)
        loss = loss_fn(model(images), labels)
        loss.backward()
        optimizer.step()
        total_loss += loss.item() * len(labels)
        count += len(labels)
    return total_loss / count


@torch.inference_mode()
def accuracy(model, batches):
    model.eval()
    correct = 0
    count = 0
    for images, labels in batches:
        predicted = model(images).argmax(dim=1)
        correct += (predicted == labels).sum().item()
        count += len(labels)
    return correct / count


def main():
    torch.manual_seed(42)
    torch.set_num_threads(2)
    train, validation, test = map(images_as_tensors, digit_splits())
    train_loader = DataLoader(
        train, batch_size=64, shuffle=True, generator=torch.Generator().manual_seed(7)
    )
    val_loader = DataLoader(validation, batch_size=128)
    test_loader = DataLoader(test, batch_size=128)
    model = create_model()
    optimizer = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=1e-2)
    loss_fn = nn.CrossEntropyLoss()

    for epoch in range(1, 13):
        loss = train_epoch(model, train_loader, optimizer, loss_fn)
        if epoch == 1 or epoch % 3 == 0:
            print(f"{epoch:2d}  loss={loss:.4f}  validation={accuracy(model, val_loader):.1%}")

    print(f"Test accuracy: {accuracy(model, test_loader):.1%}")


if __name__ == "__main__":
    main()
```

## Related lessons

- Compare the CNN with the earlier dense classifier on the same splits. [Recognizing handwritten digits](/learn/machine-learning/recognizing-handwritten-digits)
- Review why a residual connection gives gradients a route through deep networks. [Why deep networks are hard to train](/learn/machine-learning/training-deep-networks)

## Attribution

Adapted from Michael A. Nielsen’s [Neural Networks and Deep Learning](https://web.archive.org/web/20250831152854/http://neuralnetworksanddeeplearning.com), with condensed explanations and updated Python examples. This adaptation is shared under [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/).
