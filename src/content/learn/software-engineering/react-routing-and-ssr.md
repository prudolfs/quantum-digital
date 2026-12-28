## Make the URL part of the model

Use path parameters for identity and validated search parameters for filters, paging, or sorting that should survive a reload. Nest routes under a layout and render child content in an `Outlet`. Use `Link` for navigation and the router’s navigation API after an event such as a successful save. Route matches can drive breadcrumb names and active links. Enable scroll restoration for back and forward navigation. [Routing type safety](https://tanstack.com/router/latest/docs/framework/react/guide/type-safety) · [Scroll restoration](https://tanstack.com/router/latest/docs/framework/react/guide/scroll-restoration)

A browser history router needs the host to serve the app at deep URLs. A hash history can work on static hosting without rewrites. A memory history is useful in tests. Put route-level reads in loaders when the view needs them during navigation. If a loader and component use the same remote resource, reuse Query options and prefetch through the same QueryClient. Include validated search dependencies in `loaderDeps` when they affect loader data. [TanStack Router data loading](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading) · [Integrating an external cache](https://tanstack.com/router/latest/docs/framework/react/guide/external-data-loading)

## Rendering on the server

SSR sends request-time HTML. Static generation prepares HTML ahead of time. Hydration connects the client app to server-generated HTML and expects the initial rendered output to match. Read browser-only state after hydration or provide a matching initial snapshot. Streaming can send parts of a response as they are ready. Server Components describe a separate execution model and can coexist with SSR. [React hydrateRoot](https://react.dev/reference/react-dom/client/hydrateRoot)

TanStack Start adds streaming SSR, server functions, and deployment integration to TanStack Router. When migrating from React Router, move path and search contracts to TanStack routes and port route data, loading UI, and history behavior one route at a time. For a Next.js codebase, `getServerSideProps` and `getStaticProps` belong to the Pages Router. The App Router uses layouts, Server Components, and its own data and caching APIs. Verify rendering and cache policies independently when moving to Start. [TanStack Start](https://tanstack.com/start/latest/docs/framework/react/overview) · [Next.js App Router migration](https://nextjs.org/docs/app/guides/migrating/app-router-migration)

Use `beforeLoad` to redirect when the UI requires a signed-in user. Enforce permissions at the server endpoint or server function that reads or writes protected data. The example contains public fixture data. [Authenticated routes](https://tanstack.com/router/latest/docs/framework/react/guide/authenticated-routes) · [Server functions](https://tanstack.com/start/latest/docs/framework/react/guide/server-functions)

<!-- learn:experiment react-routing-and-ssr -->

## Example · Browse a typed topic directory

Open a topic, change filters, and use the back button. Reload a detail URL and try an unknown topic ID. The small route tree is declared in code so the example fits in one file. [Code-based routing](https://tanstack.com/router/latest/docs/framework/react/routing/code-based-routing) · [Validated search params](https://tanstack.com/router/latest/docs/framework/react/guide/search-params)

```tsx
// src/App.tsx
import {
  Link, Outlet, RouterProvider, createRootRoute, createRoute, createRouter, notFound, redirect,
} from '@tanstack/react-router'
import { z } from 'zod'

const topics = [
  { id: 'identity', title: 'State and identity', track: 'core' },
  { id: 'effects', title: 'Effects and cleanup', track: 'core' },
  { id: 'streaming', title: 'Streaming SSR', track: 'advanced' },
]
const filters = ['all', 'core', 'advanced'] as const
const searchSchema = z.object({ track: z.enum(filters).catch('all').default('all') })

const rootRoute = createRootRoute({
  component: Outlet,
  notFoundComponent: () => <h1>Page not found</h1>,
})
const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => { throw redirect({ to: '/topics' }) },
})
const topicsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'topics',
  validateSearch: searchSchema,
  component: TopicLayout,
})
const detailRoute = createRoute({
  getParentRoute: () => topicsRoute,
  path: '$topicId',
  loader: ({ params }) => {
    const topic = topics.find((item) => item.id === params.topicId)
    if (!topic) throw notFound()
    return topic
  },
  component: TopicDetail,
  notFoundComponent: () => <p role="status">Topic not found. Choose one from the list.</p>,
})

function TopicLayout() {
  const { track } = topicsRoute.useSearch()
  const visible = topics.filter((topic) => track === 'all' || topic.track === track)
  return (
    <>
      <h1>Study topics</h1>
      <nav aria-label="Topic filters" className="flex flex-wrap gap-3">
        {filters.map((filter) => (
          <Link
            key={filter}
            to="/topics"
            search={{ track: filter }}
            activeOptions={{ exact: true, includeSearch: true }}
            activeProps={{ className: 'font-bold' }}
          >
            {filter === 'all' ? 'All topics' : filter === 'core' ? 'Core' : 'Advanced'}
          </Link>
        ))}
      </nav>
      <ul className="panel">
        {visible.map((topic) => (
          <li key={topic.id}>
            <Link to="/topics/$topicId" params={{ topicId: topic.id }} search={{ track }}>
              {topic.title}
            </Link>
          </li>
        ))}
      </ul>
      <Outlet />
    </>
  )
}

function TopicDetail() {
  const topic = detailRoute.useLoaderData()
  return <section className="panel"><h2>{topic.title}</h2><p>Track: {topic.track}</p></section>
}

const routeTree = rootRoute.addChildren([homeRoute, topicsRoute.addChildren([detailRoute])])
const router = createRouter({ routeTree, scrollRestoration: true })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

export default function App() {
  return <RouterProvider router={router} />
}
```

## Related lessons

For file-based routes and links that open an app, see [Navigation and deep links](/learn/software-engineering/react-native-navigation-and-deep-links).

## Example setup

Use the practice project from [Components, rendering, and identity](/learn/software-engineering/react-components-and-state) and follow the file and dependency instructions in this lesson.
