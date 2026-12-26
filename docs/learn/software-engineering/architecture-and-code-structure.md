# Architecture and code structure

**Learning objective** — Design a feature boundary that lets callers use a capability while its implementation changes independently.

## Start with the change you want to contain

Imagine the website has an index page, a lesson route and a sitemap. All three need to know which lessons are published. If each caller scans content files, interprets metadata and filters drafts, changing the metadata format means editing three places. Give those rules one owner and expose operations in terms the callers already understand.

A **deep module** hides substantial behavior behind a **shallow interface**. Depth refers to how much a caller can get done with how little it needs to know. A directory can be flat and still contain a deep module.

```ts
type LessonOutline = { slug: string; title: string }

type LessonNavigation = {
  current: LessonOutline
  previous?: LessonOutline
  next?: LessonOutline
}

declare function resolveLessonNavigation(
  subjectSlug: string,
  lessonSlug: string,
): LessonNavigation | undefined
```

The caller supplies two slugs. The result gives it what it needs to render navigation. The catalog handles discovery, validation, publication rules and ordering. The caller only needs to know that `undefined` means the lesson is unavailable. An API that exposed `readFiles()`, `parseMetadata()` and `sortByOrder()` would require every caller to reconstruct that behavior.

## Draw arrows for imports

```mermaid
flowchart LR
  Route["TanStack Start route"] --> API["Learn public API"]
  Sitemap["Sitemap"] --> API
  API --> Catalog["Catalog internals"]
  Catalog --> Content["Lesson content"]
```

Draw an arrow from the importing code to what it imports. The catalog owns lesson rules and can be exercised without the router. A second feature can call the Learn API, and any code that composes both features can live at the route or application level. A dependency cycle is a reason to check whether the two features share an invariant that belongs under one owner.

## Separate folders, packages and services

| Boundary                       | What it provides                                                    | Cost                                                                 |
| ------------------------------ | ------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Feature folder and entry point | Ownership and a small set of imports inside one app                 | Conventions need to be maintained in review or enforced by tooling   |
| Workspace package              | A dependency and build boundary for multiple apps or consumers      | Package exports, dependency declarations and build coordination      |
| Service                        | A runtime boundary for independent deployment, resources or scaling | Network failures, API compatibility, and operations across processes |

Robotics Lab is an example of a workspace split because several runnable apps compose reusable robotics packages. QD Editor shows the same dependency discipline inside an app. Its scene editor consumes the asset editor's frame picker through the asset feature's entry point. Learn starts with that second pattern inside its TanStack Start app. [Learn architecture](../architecture.md)

## Exercise

Sketch the index, lesson page and sitemap. First give each caller a path to the raw metadata. Then give each caller only the catalog operation it needs. Introduce a change that replaces numeric ordering with a per-subject lesson sequence. Count which callers need edits in each design. Try adding a second app that needs the catalog and decide what would justify a package boundary.
