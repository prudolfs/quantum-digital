# Learn architecture

`/learn` will be a feature inside the existing TanStack Start app. TanStack Start owns the route tree, server rendering and route loaders. Learn owns the lesson catalog, lesson pages and experiments. The layout below is a proposal for the first implementation. See the [Learn plan](../learn-plan.md) for milestones and the [website architecture](../architecture.md) for the current system.

The initial `/learn` route is a direct-access preview for testing. It uses `noindex` and stays outside site navigation and discovery listings until launch.

## What to borrow

- **Robotics Lab** groups runnable applications under `apps/` and reusable capabilities under `packages/`. Apps compose packages, and packages stay independent of the apps that call them. Use the same dependency direction inside Quantum Digital. Consider a workspace package when another application needs to consume a stable capability or it needs a separate build, runtime or dependency boundary.
- **QD Editor** gives features a focused entry point. The scene editor can import the asset editor's frame picker without knowing how asset collections, selection or previews work. Use that approach for Learn with ordinary imports. TanStack Start already provides routing and page composition.

## Proposed layout

```text
src/
  routes/
    learn.index.tsx
    learn.$subject.index.tsx
    learn.$subject.$lesson.tsx
  content/
    learn/
      machine-learning/
  modules/
    learn/
      index.ts
      catalog.ts
      lesson-page.tsx
      experiments/
```

| Location             | Responsibility                                                                                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/routes/`        | Bind URLs to pages. Read route params, call the catalog, handle missing entries and set page metadata.                                                          |
| `src/content/learn/` | Store publishable Markdown/MDX, lesson metadata and prose in Git. Topic groupings can live in subject metadata.                                                 |
| `src/modules/learn/` | Own content discovery, validation, ordering, navigation, rendering and the experiment implementations. Begin with a few files and group internals as they grow. |
| `src/components/ui/` | Provide the site's existing UI primitives to Learn. Keep lesson-specific components inside Learn until another feature needs them.                              |

The lesson URL includes a subject and lesson slug. Topics group lessons in navigation and can change without moving lesson URLs. Lesson slugs need to be unique within a subject. The [software engineering drafts](software-engineering/README.md) are editorial material under `docs/`. A reviewed lesson moves into the publishable content tree when the platform is ready for it.

## Module interface

Routes import named exports from `@/modules/learn`. The first routes might need `listSubjects()`, `getSubject(slug)`, `resolveLesson(subjectSlug, lessonSlug)` and a `LessonPage` component. Add the exports their callers actually need. Within the feature, use direct relative imports between files. Keep catalog indexing, metadata parsing, exercise parameters and renderer setup private.

For a lesson request, the route asks Learn for a lesson and maps a missing result to the router's 404. Learn resolves the published entry, its metadata and neighboring lesson links. The route uses the metadata for the page head and hands the public lesson data to the renderer. Pass serializable data through loaders. Keep MDX component imports in the rendering path and keep any server-only I/O behind a server-only entry point or Start server function. Keep interactive visualization code on a lazy loading path and render the essential explanation in server HTML.

Use the same catalog rules for the home listing, subject navigation and direct lesson URLs. Author-facing drafts should stay outside the public catalog and out of published bundles. Validate metadata and duplicate slugs during content checks so broken entries are caught before release.

## First slice

Implement one subject page and one complete lesson with the real catalog and renderer. Give the lesson one interactive experiment with a readable static explanation. Verify direct navigation, missing or unpublished slugs, metadata, keyboard use and the JavaScript-free view before expanding the catalog.
