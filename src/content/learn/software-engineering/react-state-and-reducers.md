## State is a render snapshot

Treat props and state as read-only for a render. A setter schedules a future render. The handler in an existing render still sees its own values. Use an updater such as `setCount(n => n + 1)` when the next value depends on pending state. Replace arrays or objects when updating state and share unchanged references. Derive values such as counts from existing state during render. [State as a snapshot](https://react.dev/learn/state-as-a-snapshot)

Props carry input down the tree. Callback props let children report events to the owner. Lift state to the closest common owner when siblings need to coordinate. Context distributes values through a subtree without passing them through every layer. A changed context value updates consumers, including memoized ones. Split contexts by responsibility when that makes consumers more precise. React 19 accepts `<ThemeContext value={theme}>`; older React uses `<ThemeContext.Provider>`. [React context](https://react.dev/reference/react/useContext)

## Reducers and external stores

Use a reducer when several events must obey the same transition rules. Keep it pure and represent events with a discriminated union. A reducer remains local to its owner unless you expose its state and dispatch. For shared client state across features, Zustand offers a store with selectors. Select stable slices, and scope server-rendered stores per request when they contain request-specific data. Redux Toolkit is the modern Redux API and remains relevant when a team uses its action conventions, middleware, or devtools. Query caches handle fetched data such as freshness and refetching. [Zustand create](https://zustand.docs.pmnd.rs/reference/apis/create) · [Redux Toolkit](https://redux.js.org/introduction/why-rtk-is-redux-today)

<!-- learn:experiment react-state-and-reducers -->

## Example · Undo and redo as transitions

Increment, undo, then increment again. The new edit starts a new branch and discards redo history. The same reducer can track text snapshots. In a text editor, group edits into deliberate undo steps and cap history size as needed.

```tsx
// src/App.tsx
import { useReducer } from 'react'

export type History = { past: number[]; present: number; future: number[] }
type Action = { type: 'add'; amount: number } | { type: 'undo' } | { type: 'redo' }
const initial: History = { past: [], present: 0, future: [] }

export function historyReducer(state: History, action: Action): History {
  const { past, present, future } = state
  switch (action.type) {
    case 'add':
      if (action.amount === 0) return state
      return { past: [...past, present], present: present + action.amount, future: [] }
    case 'undo': {
      const previous = past.at(-1)
      if (previous === undefined) return state
      return { past: past.slice(0, -1), present: previous, future: [present, ...future] }
    }
    case 'redo': {
      const next = future[0]
      if (next === undefined) return state
      return { past: [...past, present], present: next, future: future.slice(1) }
    }
  }
}

export default function App() {
  const [history, dispatch] = useReducer(historyReducer, initial)
  return (
    <>
      <h1>Counter history</h1>
      <div className="panel">
        <p role="status">Count: {history.present}</p>
        <div className="flex flex-wrap gap-2">
          <button className="button primary" onClick={() => dispatch({ type: 'add', amount: 1 })}>Increment</button>
          <button className="button" onClick={() => dispatch({ type: 'add', amount: -1 })}>Decrement</button>
          <button className="button" disabled={!history.past.length} onClick={() => dispatch({ type: 'undo' })}>Undo</button>
          <button className="button" disabled={!history.future.length} onClick={() => dispatch({ type: 'redo' })}>Redo</button>
        </div>
      </div>
    </>
  )
}
```

## Example · Share notifications across features

Use this as an alternative `src/App.tsx`. The trigger writes to the store. The inbox subscribes to messages independently. A theme preference could use the same structure with a selector for the selected theme.

<!-- learn:experiment store-selectors -->

```tsx
// src/App.tsx
import { create } from 'zustand'

type Notice = { id: string; text: string }
type InboxState = {
  notices: Notice[]
  add: (notice: Notice) => void
  dismiss: (id: string) => void
}

const useInbox = create<InboxState>()((set) => ({
  notices: [],
  add: (notice) => set((state) => ({ notices: [...state.notices, notice] })),
  dismiss: (id) => set((state) => ({ notices: state.notices.filter((notice) => notice.id !== id) })),
}))

function SaveButton() {
  const add = useInbox((state) => state.add)
  return (
    <button className="button primary" onClick={() => add({ id: crypto.randomUUID(), text: 'Practice session saved.' })}>
      Simulate save
    </button>
  )
}

function Inbox() {
  const notices = useInbox((state) => state.notices)
  const dismiss = useInbox((state) => state.dismiss)
  return (
    <section className="panel" aria-labelledby="inbox-title">
      <h2 id="inbox-title">Notifications</h2>
      <p role="status">{notices.length} {notices.length === 1 ? 'notification' : 'notifications'}</p>
      <ul>
        {notices.map((notice, index) => (
          <li className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-2" key={notice.id}>
            {notice.text}
            <button className="button" aria-label={`Dismiss notification ${index + 1}`} onClick={() => dismiss(notice.id)}>
              Dismiss
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function App() {
  return <><h1>Shared notifications</h1><SaveButton /><Inbox /></>
}
```

## Run the examples

Use the practice project from [Components, rendering, and identity](/learn/software-engineering/react-components-and-state). Paste one example at a time into `src/App.tsx`. The shared notifications example uses `zustand@5`.
