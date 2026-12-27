## A draft outlives its row

A reader writes an unsaved note beside Activation, scrolls through the catalog, and comes back. The note belongs to the lesson. The row on screen is a temporary view of that lesson.

The [React state lesson](/learn/software-engineering/react-components-and-state) showed what happens when keyed rows move. A virtualized list adds a different question: what if the row is removed from the React tree entirely? On a phone, mounting every row of a large catalog can cost memory and time. React Native's `FlatList` uses a render window around the visible area and can unmount rows as they leave that window.

## Scroll away, then return

With **Inside the row** selected, type a draft for Activation. Predict what it will say after you scroll away and back. Scroll down in the lab or use **Jump to later lessons**. Check the render-window readout to see when Activation unmounts, then return to it.

Switch to **In the screen**, which starts a fresh comparison. Repeat with the same lesson ID. The browser lab uses fixed-height rows and a small render window to make the mount and unmount observable.

<!-- learn:experiment -->

## The owner determines what survives

A stable key identifies a row among its siblings while React can match it to an existing component. Once the row unmounts, its local state is discarded. When it mounts again, it reads its initial state. Giving it the same key on the way back does not bring back that draft.

A screen that stays mounted can hold drafts by lesson ID. When a row returns, it reads from the same screen-owned data. If drafts must also survive leaving that screen or restarting the app, put them in a store or persist them according to the product's requirements.

A row just outside the viewport may still be mounted. `FlatList` renders ahead and keeps its initial batch mounted by default for quick scroll-to-top. When testing a real list, edit an item beyond the initial batch and scroll far enough for it to leave the render window. Clipping a native view alone does not establish that its React component unmounted.

## Keep the draft in the screen

```tsx
import { useState } from 'react'
import { FlatList, TextInput } from 'react-native'

type Lesson = { id: string; title: string }

export function NotesScreen({ lessons }: { lessons: Lesson[] }) {
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  return (
    <FlatList
      data={lessons}
      keyExtractor={(lesson) => lesson.id}
      extraData={drafts}
      renderItem={({ item }) => (
        <TextInput
          accessibilityLabel={`Draft for ${item.title}`}
          value={drafts[item.id] ?? ''}
          onChangeText={(draft) =>
            setDrafts((previous) => ({ ...previous, [item.id]: draft }))
          }
        />
      )}
    />
  )
}
```

The stable key still matches the lesson. The draft's lifetime now follows the screen. `extraData` makes the list's dependency on the draft map explicit, and the update gives that map a new identity. In a review, first decide what a user expects to survive. Then test that lifetime by scrolling away and returning, navigating away, or reopening the app as appropriate.

In [React Native feature boundaries](/learn/software-engineering/react-native-feature-boundaries), apply that reasoning to bookmarks that must survive a restart and an offline reconnect.

## Further reading

- [React Native: FlatList](https://reactnative.dev/docs/flatlist)
- [React Native: VirtualizedList](https://reactnative.dev/docs/virtualizedlist)
