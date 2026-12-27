## Keep the editor in sync

Imagine a lesson editor with two rows, Activation and Perceptron. Each row has an unsaved draft. An editor can reverse the order while typing, and the draft should still belong to the same lesson.

In a manually updated interface, every action needs to keep the labels, input values and row order in sync. React gives you another way to write the update. A component describes the UI for its current inputs and state. When either changes, React calls components to work out the next UI and then commits any changes the DOM needs. You can describe a row once and use it in both positions.

## Predict which row keeps the draft

Enter a draft for **Activation** with **Lesson ID** selected. Predict where it will be after you reverse the list, then try it. Switch to **List position**, which starts a fresh comparison. Enter a draft for Activation again, wherever it is now, and reverse the list. Watch the lesson label, the draft and the key together.

<!-- learn:experiment -->

## Why the two runs differ

The list owns the order. The row receives its lesson as a prop, and the row's draft is local state. Reversing the list changes the props each row should display. React uses the component type and its place in the tree to decide whether it can reuse the existing state. Among siblings, a key can identify that place across a reorder.

| Key           | What React can match after the reverse                                    | What the editor sees                                     |
| ------------- | ------------------------------------------------------------------------- | -------------------------------------------------------- |
| Lesson ID     | The Activation row before and after the move                              | The draft moves with Activation.                         |
| List position | The row previously in the first position and the row now in that position | The draft stays in the slot, whose lesson label changes. |

The editor uses the first rule because the draft belongs to a lesson. Use a stable ID from the data for reorderable lists. Keys are local to a set of siblings, and React does not pass them to the row as a prop.

## Choose where state lives

```tsx
import { useState } from 'react'

type Lesson = { id: string; title: string }

function DraftRow({ lesson }: { lesson: Lesson }) {
  const [draft, setDraft] = useState('')

  return (
    <label>
      Draft for {lesson.title}
      <input
        value={draft}
        onChange={(event) => setDraft(event.currentTarget.value)}
      />
    </label>
  )
}

export function LessonEditor({ lessons }: { lessons: Lesson[] }) {
  const [reversed, setReversed] = useState(false)
  const ordered = reversed ? [...lessons].reverse() : lessons

  return (
    <>
      <button onClick={() => setReversed((previous) => !previous)}>
        Reverse order
      </button>
      {ordered.map((lesson) => (
        <DraftRow key={lesson.id} lesson={lesson} />
      ))}
    </>
  )
}
```

The parent stores the user's order choice. It derives the visible order during render. Each row owns its draft as long as that row remains mounted. If a Save All button needs all the drafts, or a filter can hide a row while the draft must survive, lift the drafts above the rows and keep them by lesson ID. Add an effect when there is an external system to synchronize with, such as a browser storage subscription. The order and draft calculations here belong in render and input handlers.

When reviewing a generated list, try editing a row and then inserting, removing or reordering an item above it. Read the key expression with the state owner in mind. In [React feature boundaries](/learn/software-engineering/react-feature-boundaries), apply the same question to the route, catalog and experiment state.

## Further reading

- [React: Render and commit](https://react.dev/learn/render-and-commit)
- [React: Rendering lists](https://react.dev/learn/rendering-lists)
- [React: Preserving and resetting state](https://react.dev/learn/preserving-and-resetting-state)
