## JSX, props, and composition

React provides components and rendering for user interfaces. Routing, data fetching, and application structure come from the surrounding stack. Angular supplies more of that stack as an integrated framework. Vue supports templates as well as JSX. React can render server-generated HTML and interactive client views.

JSX produces element descriptions. Braces evaluate JavaScript, and ordinary text interpolation is escaped by React. Treat raw HTML insertion as a separate trust boundary. Type props with object types and composition slots with `ReactNode` when they can accept text, elements, or fragments. Function components use Hooks. Class components still exist in older code, including class-based error boundaries. Higher-order components wrap a component, while custom Hooks share stateful logic without adding a wrapper to the tree. [React DOM elements](https://react.dev/reference/react-dom/components/common)

## Render, commit, and match identity

An update schedules rendering. React calls components to compute the next tree, then commits DOM changes. A child rendering can produce the same DOM as before. Fiber is the internal representation that lets React schedule units of render work. React may restart or abandon a concurrent render, so render should stay pure. Keep subscriptions, writes, and other side effects in the appropriate events or Effects. [Render and commit](https://react.dev/learn/render-and-commit)

Within a parent, React matches elements by type, key, and position. Stable data IDs let sibling items retain their identity when reordered. An index key can attach one item’s local state or DOM input to another after insertion or reordering. A changed key deliberately resets a subtree. Keys are local to the sibling group. [Preserving and resetting state](https://react.dev/learn/preserving-and-resetting-state)

## Example · Keep drafts attached to their rows

Type in a note and reverse the list. The note follows its topic. Then switch to position keys and repeat the experiment.

```tsx
// src/App.tsx
import { useState } from 'react'

type Topic = { id: string; title: string }

const topics: Topic[] = [
  { id: 'render', title: 'Render and commit' },
  { id: 'effects', title: 'Effects and cleanup' },
  { id: 'state', title: 'State ownership' },
]

function TopicRow({ topic }: { topic: Topic }) {
  const [note, setNote] = useState('')
  return (
    <li className="border-b border-slate-200 py-3 last:border-b-0">
      <label className="field">
        {topic.title}
        <input className="control" value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
    </li>
  )
}

export default function App() {
  const [reversed, setReversed] = useState(false)
  const [usePositions, setUsePositions] = useState(false)
  const rows = reversed ? [...topics].reverse() : topics

  return (
    <>
      <h1>List identity</h1>
      <div className="flex flex-wrap items-center gap-4">
        <button className="button primary" onClick={() => setReversed((value) => !value)}>
          Reverse list
        </button>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={usePositions} onChange={(event) => setUsePositions(event.target.checked)} />
          Use position keys
        </label>
      </div>
      <ul className="panel" key={usePositions ? 'positions' : 'ids'}>
        {rows.map((topic, index) => (
          <TopicRow key={usePositions ? index : topic.id} topic={topic} />
        ))}
      </ul>
    </>
  )
}
```

## Run the example

Create a Vite React and TypeScript project, paste the example into `src/App.tsx`, then open the URL printed by Vite.

```sh
npm create vite@latest react-lab -- --template react-ts
cd react-lab
npm install
npm run dev
```

The example works with the template's default CSS. To start the second run, turn on **Use position keys**, then enter a fresh note before reversing the list. Changing the key on the list resets the previous drafts.
