## Find the value's owner

A reader opens the perceptron lesson from a shared link, moves the threshold to 0.65, then follows the link to Activations. When they press Back, the previous lesson address should return. In this example the threshold starts fresh because it was a temporary experiment setting. If the product later promises shareable experiment settings, the threshold becomes part of the URL and should restore with it.

The [catalog module](/learn/software-engineering/architecture-and-code-structure) owns which lessons are published and their order. The React page puts those results together with the reader's temporary choices.

| Value                        | Owner                                                                                               |
| ---------------------------- | --------------------------------------------------------------------------------------------------- |
| Subject and lesson selection | The route, so Back, reload, and direct links work.                                                  |
| Title and lesson order       | The [catalog](/learn/software-engineering/architecture-and-code-structure), so all consumers agree. |
| Threshold                    | The experiment, so it resets when you leave the lesson.                                             |
| Predicted class              | A calculation from the score and threshold.                                                         |

Try the [perceptron experiment](/learn/machine-learning/perceptron) while thinking about which of these values changes. Moving the slider updates the threshold. The URL, lesson title, and sample's weighted score stay fixed.

## Derive values during render

```tsx
import { useState } from 'react'

function ThresholdExperiment({ score }: { score: number }) {
  const [threshold, setThreshold] = useState(0.5)
  const predictedClass = Number(score >= threshold)

  return (
    <label>
      Threshold
      <input
        type="range"
        min={0.3}
        max={0.75}
        step={0.01}
        value={threshold}
        onChange={(event) => setThreshold(event.currentTarget.valueAsNumber)}
      />
      <output>Class {predictedClass}</output>
    </label>
  )
}
```

The label gives the control a name. The range value is stored once, and the prediction is calculated from it during render. If separate controls and a plot both read the threshold, lift it into their nearest shared parent. Use an effect to synchronize with an external system, such as a browser event or a timer, with cleanup when the component unmounts.

A lesson change can remount the experiment using its lesson ID as a React key. Put a setting above that keyed subtree only if the product promises it will survive the transition. A theme setting, for example, belongs with the site shell because it applies to every lesson.

Consider the bug if a page stores both the threshold and a separate predicted class. Changing a sample or resetting the slider has to update both values in the right order. Computing the class from the current score and threshold removes that coordination requirement. If the reader bookmarks the lesson from a phone, the bookmark has a different lifetime again. That is the problem explored in [React Native feature boundaries](/learn/software-engineering/react-native-feature-boundaries).

## Try it in a real feature

Pick a screen with two values that can disagree. Decide which value is source data and whether the other can be derived. Then open the same screen by direct URL, change its inputs, navigate away, and use Back. Compare when route state and component state should be restored.

## Further reading

- [React: Choosing the state structure](https://react.dev/learn/choosing-the-state-structure)
- [React: Sharing state between components](https://react.dev/learn/sharing-state-between-components)
