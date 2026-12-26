## What to observe

Scrub through the epochs. Training and validation loss both drop at first. Later, training loss keeps falling while validation loss rises. Pick a checkpoint using the validation curve, then use **Use this checkpoint** to reveal its held-out test error.

Each epoch here is one full-batch update. The run is reproducible and uses three fixed sets of four synthetic examples each. With two inputs `x` and `z`, the target signal is `1.2 * x`. The training labels also happen to contain a term of `3 * z`. The other sets use the clean signal, with slightly different inputs. This deliberately gives the model a tempting shortcut in the training data.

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

You have now traced the full loop: make a prediction, measure the error, calculate a gradient, update the model, and check whether it improves on data it did not train on.

## Further reading

- [Google Machine Learning Crash Course: Dividing the original dataset](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets)
