## Check whether the improvement carries over

A lower training loss proves the model fits the examples it saw better. It leaves another question open: does it also make better predictions on new examples? To make the difference visible, this lab uses a small two-weight regression model in place of the previous network. The training loop still minimizes squared loss.

There are three fixed sets of four synthetic examples. The underlying signal depends on `x`. In training, the labels also contain a pattern from a second input, `z`, that does not repeat in validation or test. Scrub the **Epoch** slider and look for when the validation curve stops improving. Choose a checkpoint before revealing the test result.

<!-- learn:experiment -->

## What to observe

Scrub through the epochs. Training and validation loss both drop at first. Later, training loss keeps falling while validation loss rises. Pick a checkpoint using the validation curve, then use **Use this checkpoint** to reveal its held-out test error.

Each epoch in this demonstration is one full-batch update. The curve at epoch zero records the model before its first update. The lowest validation point suggests a stopping checkpoint for this setup. A later checkpoint may look better if you only inspect the training curve.

## Why the two curves separate

The model predicts `weightX * x + weightZ * z`. On all three sets, the underlying signal is `1.2 * x`. The training labels also include a term of `3 * z`. Early steps learn the strong signal in `x` first. The training gradients keep pulling `weightZ` up after that because doing so explains part of the training variation. On the other sets, that contribution makes the predictions worse because the added pattern is absent.

In this setup the shortcut is built into the sample so you can see the effect clearly. In a real project, look for a similar gap between examples collected for training and the situations the model will be used in. A split that repeats the same shortcut can give a deceptively good validation score.

## Decide what each dataset can tell you

- **Training:** use these rows to calculate parameter updates.
- **Validation:** use these rows to compare checkpoints and choose when to stop.
- **Test:** evaluate the chosen checkpoint on these untouched rows. Repeatedly choosing a checkpoint based on test results turns the test set into another validation set.

The first input has a strong effect, so the model captures the main trend quickly. Continued updates learn the training-specific term more closely, improving the training score while hurting predictions on other data. This is one controlled example of **overfitting**. The small synthetic test set demonstrates the workflow. A real project needs data representative of the cases the model will face.

## Sketch the workflow in code

```ts
const checkpoints = trainOn(trainingExamples)
const selected = checkpoints.reduce((best, candidate) =>
  meanLoss(candidate, validationExamples) < meanLoss(best, validationExamples)
    ? candidate
    : best,
)
const finalError = meanLoss(selected, testExamples)
```

In [Train and test a small neural network](/learn/machine-learning/train-a-small-network), apply this checkpoint workflow to the same network you traced in the forward-pass and backpropagation lessons.

For a related example in an application, see [Evaluate an AI workflow by stage](/learn/software-engineering/ai-evaluation).

## Further reading

- [Google Machine Learning Crash Course: Dividing the original dataset](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets)
