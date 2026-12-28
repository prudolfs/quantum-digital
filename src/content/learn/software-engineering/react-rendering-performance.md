## Measure the bottleneck

Use React DevTools or `Profiler` to see which commits take time. Use the browser Performance and Network panels to tell slow rendering apart from layout, a large download, or expensive computation. Profile a representative interaction. Localize state, avoid Effect-driven chains of updates, shrink expensive trees, and confirm the result with another measurement. [React Profiler](https://react.dev/reference/react/Profiler)

`memo` can skip a parent-driven render when props compare equal. `useMemo` can reuse a calculation. `useCallback` can reuse a function identity. State and context updates can still render a memoized component. Use memoization for measured costs or a genuine identity requirement, and keep it outside the correctness of the code. React Compiler can automate much of this if it is enabled in the build. React version and compiler configuration are separate. [React Compiler](https://react.dev/learn/react-compiler/introduction)

## Schedule or remove work

Wrap a non-urgent state update in a transition. Keep the updates controlling a text input urgent. With `useDeferredValue`, the input can update immediately while an expensive result view catches up. Debounce when the goal is fewer requests. Use a worker when a pure computation occupies the main thread for too long. [Deferred values](https://react.dev/reference/react/useDeferredValue)

Declare `lazy(() => import('./Details'))` outside the component and render it under `Suspense` to split code. Place boundaries where partial content makes sense. A Suspense fallback is activated by a supported source such as a lazy component, a cached promise read with `use`, or a framework integration. An ordinary Effect fetch needs explicit loading UI. An error boundary handles render errors and failed lazy imports. [React Suspense](https://react.dev/reference/react/Suspense)

<!-- learn:experiment react-rendering-performance -->

## Example · Filter and virtualize a large catalog

TanStack Table computes the row model. TanStack Virtual mounts a window of rows. Search for `worker` and scroll the results. For a real comparison, inspect the DOM row count and measure typing before and after virtualization. For a conventional small table, prefer semantic table markup. [TanStack Table](https://tanstack.com/table/v8/docs/introduction) · [TanStack Virtual](https://tanstack.com/virtual/latest/docs/framework/react/react-virtual)

```tsx
// src/App.tsx
import { useDeferredValue, useRef, useState } from 'react'
import {
  type ColumnDef, getCoreRowModel, getFilteredRowModel, getSortedRowModel, useReactTable,
} from '@tanstack/react-table'
import { useVirtualizer } from '@tanstack/react-virtual'

type Topic = { id: string; title: string }
const subjects = ['Forms', 'Router', 'Effects', 'Workers', 'Rendering']
const topics: Topic[] = Array.from({ length: 10_000 }, (_, index) => {
  const number = String(index + 1).padStart(5, '0')
  return { id: number, title: `${subjects[index % subjects.length]} exercise ${number}` }
})
const columns: ColumnDef<Topic>[] = [{ accessorKey: 'title', header: 'Topic' }]

export default function App() {
  const [filter, setFilter] = useState('')
  const deferred = useDeferredValue(filter)
  const scroll = useRef<HTMLDivElement>(null)
  const table = useReactTable({
    data: topics,
    columns,
    getRowId: (row) => row.id,
    state: { globalFilter: deferred },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })
  const { rows } = table.getRowModel()
  const virtual = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scroll.current,
    estimateSize: () => 40,
    getItemKey: (index) => rows[index]!.id,
    overscan: 5,
  })
  const sort = table.getColumn('title')?.getIsSorted()

  return (
    <>
      <h1>Exercise catalog</h1>
      <label className="field">
        Filter exercises
        <input className="control" value={filter} onChange={(event) => {
          scroll.current?.scrollTo({ top: 0 })
          setFilter(event.target.value)
        }} />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status">{filter !== deferred ? 'Updating results…' : `${rows.length.toLocaleString()} exercises`}</p>
        <button className="button" onClick={() => {
          scroll.current?.scrollTo({ top: 0 })
          table.setSorting([{ id: 'title', desc: sort === 'asc' }])
        }}>
          {sort === 'asc' ? 'Sort Z to A' : 'Sort A to Z'}
        </button>
      </div>
      <div ref={scroll} tabIndex={0} role="region" aria-label="Exercise results" className="h-80 overflow-auto border border-slate-300 bg-white">
        <ul className="relative" style={{ height: virtual.getTotalSize() }}>
          {virtual.getVirtualItems().map((item) => (
            <li
              key={item.key}
              aria-setsize={rows.length}
              aria-posinset={item.index + 1}
              className="absolute inset-x-0 top-0 truncate border-b border-slate-200 px-3 py-2"
              style={{ height: item.size, transform: `translateY(${item.start}px)` }}
            >
              {rows[item.index]!.original.title}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
```

## Related lessons

For native list windows, images and gestures, see [Lists, images, gestures, and animation](/learn/software-engineering/react-native-virtualized-list-state).

## Example setup

Use the practice project from [Components, rendering, and identity](/learn/software-engineering/react-components-and-state) and follow the file and dependency instructions in this lesson.
