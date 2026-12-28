## Test transitions and user behavior

Unit-test pure functions such as reducers and schemas. Use component integration tests for interactions across a form, router, provider, or cache. Use browser tests for real layout, focus, history, and APIs such as Intersection Observer. Mock the API boundary for error, retry, and out-of-order responses while keeping the component and query cache in the test. Give each test its own state or QueryClient.

Query controls the way a user finds them. Prefer roles and accessible names, use `getBy…` for current content, `findBy…` for content that will appear, and `queryBy…` to check absence. Wrap a context consumer in the provider it needs. Use a memory history to exercise route behavior without sharing global browser history. The same Testing Library habits apply with Vitest or Jest. [Testing Library queries](https://testing-library.com/docs/queries/about/) · [user-event](https://testing-library.com/docs/user-event/intro/)

## Organize by feature

Colocate route screens, feature components, tests, and query options so changes to a workflow stay easy to trace. Put transport and schema code at the data boundary. Keep app-wide providers and routing in composition files. Extract shared pieces when they have several real consumers. TypeScript models valid component props and actions, and Zod checks data that arrives at runtime. Start with a small feature layout and split large modules when the responsibilities become distinct.

<!-- learn:experiment react-feature-boundaries -->

## Example · Test history and async search

Copy the **Counter history** example from [the state and reducers lesson](/learn/software-engineering/react-state-and-reducers) to `src/History.tsx` and the search example from [the effects lesson](/learn/software-engineering/react-effects-and-server-state) to `src/Search.tsx`. Save the tests as `src/study.test.tsx`. The `@vitest-environment` annotation gives this file a DOM. [Vitest environments](https://vitest.dev/config/environment)

```sh
npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
npx vitest run
```

```tsx
// src/study.test.tsx
// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import History, { historyReducer } from './History'
import Search from './Search'

afterEach(cleanup)

test('a new edit discards redo history', () => {
  const branch = { past: [0], present: 2, future: [4] }
  expect(historyReducer(branch, { type: 'add', amount: 1 })).toEqual({
    past: [0, 2], present: 3, future: [],
  })
})

test('undo and redo update the visible count', async () => {
  const user = userEvent.setup()
  render(<History />)
  const redo = screen.getByRole('button', { name: 'Redo' })
  expect(redo).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Increment' }))
  await user.click(screen.getByRole('button', { name: 'Undo' }))
  expect(screen.getByRole('status')).toHaveTextContent('Count: 0')
  await user.click(redo)
  expect(screen.getByRole('status')).toHaveTextContent('Count: 1')
})

test('search displays results for the current term and clears them', async () => {
  const user = userEvent.setup()
  render(<Search />)
  const input = screen.getByRole('searchbox', { name: 'Search topics' })
  await user.type(input, 'router')
  expect(await screen.findByText('TanStack Router')).toBeInTheDocument()
  await user.clear(input)
  expect(screen.queryByText('TanStack Router')).toBeNull()
  expect(screen.getByRole('status')).toHaveTextContent('Enter a topic to search.')
})
```

## Example setup

Use the practice project from [Components, rendering, and identity](/learn/software-engineering/react-components-and-state) and follow the file and dependency instructions in this lesson.
