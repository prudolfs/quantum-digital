## Share the intent across platforms

In [State lifetime in React Native lists](/learn/software-engineering/react-native-virtualized-list-state), the screen could keep a draft after its row unmounted. A bookmark needs to last even after the screen closes. A reader saves a lesson on their phone in airplane mode, closes the app, and expects the saved lesson to appear when they reopen it. The bookmark needs a durable owner.

A mobile reader can share catalog IDs, bookmark rules, and the math behind an experiment with a web reader. Each app still owns its navigation and controls. The web reader handles URLs and browser input. The React Native reader handles native navigation, gestures, and device storage.

Define what the feature is trying to persist before choosing how to store it. For a bookmark, “set this lesson as saved” describes the desired state. “Toggle this lesson” can reverse the result if a reconnect causes the same operation to run twice.

```ts
type BookmarkChange = {
  lessonId: string
  saved: boolean
}

function applyBookmark(saved: ReadonlySet<string>, change: BookmarkChange) {
  const next = new Set(saved)
  if (change.saved) next.add(change.lessonId)
  else next.delete(change.lessonId)
  return next
}
```

A web adapter can save the local collection using browser storage. A native adapter can use device storage behind the same feature interface. Keep storage imports inside each adapter. React Native supports platform-specific files when implementations need to diverge.

## Decide what reconnect means

If bookmarks are synchronized across devices, persist the pending desired state and give each submitted operation a stable ID. A client can show “Saved on this device” when a write is queued and update it after acknowledgement. Decide how conflicts are resolved. For example, a server might reject an update based on an outdated version and let the reader choose whether to apply it over the newer state.

For a single bookmark, the sequence is straightforward. The tap updates the local list and queues an operation such as `{ lessonId: "perceptron", saved: true }`. Reopening the app restores the list and the queue from storage. When the response arrives, the app removes the matching pending operation. If the connection drops before that response, the same desired state can be sent again.

Use a separate rule for each failure. A transient connectivity error can leave the pending entry in the queue. An invalid lesson ID needs user-visible resolution. The [import retry lab](/learn/software-engineering/node-and-bun-service-boundaries) shows the related case where the server committed a change before the acknowledgement was lost.

## Try it in a real feature

Open a reader offline and save a lesson. Close and reopen it before reconnecting. Simulate receiving the acknowledgement only on the second attempt. Confirm that the bookmark stays saved and the UI stops showing a pending operation once the server responds.

## Further reading

- [React Native: Platform-specific code](https://reactnative.dev/docs/platform-specific-code)
- [React: Choosing the state structure](https://react.dev/learn/choosing-the-state-structure)
