## JSX, props, and composition

React provides components and rendering for user interfaces. Routing, data fetching, and application structure come from the surrounding stack. Angular supplies more of that stack as an integrated framework. Vue supports templates as well as JSX. React can render server-generated HTML and interactive client views.

JSX produces element descriptions. Braces evaluate JavaScript, and ordinary text interpolation is escaped by React. Treat raw HTML insertion as a separate trust boundary. Type props with object types and composition slots with `ReactNode` when they can accept text, elements, or fragments. Function components use Hooks. Class components still exist in older code, including class-based error boundaries. Higher-order components wrap a component, while custom Hooks share stateful logic without adding a wrapper to the tree. [React DOM elements](https://react.dev/reference/react-dom/components/common)

## Render, commit, and match identity

An update schedules rendering. React calls components to compute the next tree, then commits DOM changes. A child rendering can produce the same DOM as before. Fiber is the internal representation that lets React schedule units of render work. React may restart or abandon a concurrent render, so render should stay pure. Keep subscriptions, writes, and other side effects in the appropriate events or Effects. [Render and commit](https://react.dev/learn/render-and-commit)

Within a parent, React matches elements by type, key, and position. Stable data IDs let sibling items retain their identity when reordered. An index key can attach one item’s local state or DOM input to another after insertion or reordering. A changed key deliberately resets a subtree. Keys are local to the sibling group. [Preserving and resetting state](https://react.dev/learn/preserving-and-resetting-state)

<!-- learn:experiment react-components-and-state -->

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

To start the second run, turn on **Use position keys**, then enter a fresh note before reversing the list. Changing the key on the list resets the previous drafts.

## Related lessons

For the native rendering and layout model, see [Expo, native components, and layout](/learn/software-engineering/react-native-expo-and-native-layout).

## Run the examples

Create a scratch project using the Vite React and TypeScript template. Install the packages for the lessons you want to run. [Vite guide](https://vite.dev/guide/) · [Tailwind CSS Vite setup](https://tailwindcss.com/docs/installation/using-vite)

```sh
npm create vite@latest react-lab -- --template react-ts
cd react-lab
npm install
npm install -D tailwindcss@4 @tailwindcss/vite@4
npm install zustand@5 zod@4
npm install @tanstack/react-router@1 @tanstack/react-query@5 @tanstack/react-form@1
npm install @tanstack/react-table@8 @tanstack/react-virtual@3
npm run dev
```

Replace the following three files. For most lessons, copy the example to `src/App.tsx` and add any companion file named in the lesson. The testing lesson gives its own test instructions. Each demo uses local fixture data.

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [react(), tailwindcss()] })
```

```tsx
// src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="mx-auto grid max-w-2xl gap-5 px-5 py-10 sm:px-8 sm:py-14">
      <App />
    </main>
  </StrictMode>,
)
```

```css
/* src/index.css */
@import "tailwindcss";

@layer base {
  body { @apply bg-[#eef4fa] text-[#182b43] antialiased; }
  h1 { @apply text-3xl font-semibold tracking-tight; }
  h2 { @apply text-lg font-semibold; }
  a { @apply text-[#234c82] underline underline-offset-4; }
  :focus-visible { @apply outline-2 outline-offset-2 outline-[#86510d]; }
}

@layer components {
  .panel { @apply grid gap-3 border border-[#becdde] bg-white p-4; }
  .field { @apply grid gap-1 text-sm font-medium; }
  .control { @apply min-w-0 rounded-sm border border-[#8299b3] bg-white px-3 py-2; }
  .button { @apply w-fit rounded-sm border border-[#8299b3] bg-white px-3 py-2 font-medium hover:bg-[#e1ebf7] disabled:opacity-50; }
  .primary { @apply border-[#234c82] bg-[#234c82] text-white hover:bg-[#193a64]; }
}
```

Keep full Tailwind utility names in the source when selecting a style based on state. For runtime values such as a virtual row’s measured offset, use an inline style. [Tailwind class detection](https://tailwindcss.com/docs/detecting-classes-in-source-files)
