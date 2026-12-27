# Learn architecture

`/learn` runs inside the existing TanStack Start app. TanStack Start owns the route tree, server rendering and route loaders. Learn owns the lesson catalog, lesson pages and experiments. The direct-access preview includes machine learning and software engineering. See the [Learn plan](../learn-plan.md) for milestones and the [website architecture](../architecture.md) for the current system.

The learning section is a direct-access preview for testing. It uses `noindex` and stays outside site navigation and discovery listings until launch.

## What to borrow

- **Robotics Lab** groups runnable applications under `apps/` and reusable capabilities under `packages/`. Apps compose packages, and packages stay independent of the apps that call them. Use the same dependency direction inside Quantum Digital. Consider a workspace package when another application needs to consume a stable capability or it needs a separate build, runtime or dependency boundary.
- **QD Editor** gives features a focused entry point. The scene editor can import the asset editor's frame picker without knowing how asset collections, selection or previews work. Use that approach for Learn with ordinary imports. TanStack Start already provides routing and page composition.

## Layout

```text
src/
  routes/
    learn.index.tsx
    learn.$subject.index.tsx
    learn.$subject.$lesson.tsx
  content/
    learn/
      machine-learning/
      software-engineering/
  modules/
    learn/
      index.ts
      catalog.ts
    catalog.server.ts
      lesson-page.tsx
      experiments/
```

| Location             | Responsibility                                                                                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/routes/`        | Bind URLs to pages. Read route params, call the catalog, handle missing entries and set page metadata.                                                          |
| `src/content/learn/` | Store publishable Markdown, lesson metadata and prose in Git. Topic groupings can live in subject metadata.                                                     |
| `src/modules/learn/` | Own content discovery, validation, ordering, navigation, rendering and the experiment implementations. Begin with a few files and group internals as they grow. |
| `src/components/ui/` | Provide the site's existing UI primitives to Learn. Keep lesson-specific components inside Learn until another feature needs them.                              |

The lesson URL includes a subject and lesson slug. Topics group lessons in navigation and can change without moving lesson URLs. Lesson slugs need to be unique within a subject. The [software engineering drafts](software-engineering/README.md) are editorial material under `docs/`. A reviewed lesson moves into the publishable content tree when the platform is ready for it.

The [information architecture proposal](information-architecture.md) describes the next change to the catalog. Browsable paths will replace the flat topic groups in navigation and use separate browse URLs, with existing lesson URLs preserved.

## Module interface

Routes import page components, loaders and head metadata from `@/modules/learn`. The catalog runs behind Start server functions. It validates metadata and selects published subjects, topics and lessons before returning serializable page data. The routes translate a missing catalog entry into a 404 and add `noindex` to preview pages. Learn pages load on demand, and the threshold controls load separately from the static figure.

## Markdown lessons and code examples

Lessons are plain Markdown. During dev and build, the `?lesson` import renders repository-authored Markdown with TanStack Markdown and highlights code fences with Shiki. The grammar set covers JavaScript, TypeScript, JSX, TSX, Python and Rust. Other fences display as plain code. Night Owl and Night Owl Light share token markup and follow the site's theme setting, with a few token colors adjusted for readability. The catalog serves the rendered HTML, so syntax colors are present in the initial response and the tokenizers stay out of the Worker and browser bundles. [TanStack Markdown rendering](https://tanstack.com/markdown/latest/docs/core-concepts/rendering) · [Shiki dual themes](https://shiki.style/guide/dual-themes)

Each subject has an ordered `subject.ts` file next to its Markdown lessons. The first example is [Machine learning](../../src/content/learn/machine-learning/subject.ts). The subject file declares the subject and topic titles and slugs, and each lesson's title, slug, summary, introduction, difficulty, publication status and optional experiment ID. Put the motivating example and instructions before the optional `<!-- learn:experiment -->` marker. The renderer places the lab there. Put the worked interpretation, code fences, and references after the marker. Lessons without a lab use one continuous Markdown body. Keep the lesson slug stable when moving it between topics. Write section headings starting at level two because the page renders the level-one title.

The catalog checks the metadata shape, duplicate slugs, and experiment IDs. A draft can remain under `docs/` during editing or be listed with status `draft`. Catalog views and routes expose lessons with status `published`, which means available in the direct-access preview during this rollout. A Learn-owned registry maps each validated experiment ID to its React component at the author’s marker, or below the introduction when the marker is omitted. The machine-learning labs share chart and range-control primitives. Forward and backward propagation also share the same model and network diagram. New labs server-render the initial figure and values, then enable the controls after hydration. Fenced snippets remain text. [TanStack Markdown syntax profile](https://tanstack.com/markdown/latest/docs/core-concepts/syntax-profile)

## Animation and physics experiments

Use [PixiJS](https://pixijs.com/8.x/guides/components/application) for a moving 2D scene when continuous rendering, sprites or many moving elements help teach the concept. Try [`@pixi/react`](https://react.pixijs.io/getting-started/) to declare the scene. The simulation owns position, velocity and time advancement in plain TypeScript. Pixi draws snapshots, and React owns the controls and accessible numeric readouts. For lessons about integration, the step size is explicit and independent of the display frame rate. A step action advances exactly one simulation step. A running scene updates its drawn objects per frame and publishes readouts at a readable cadence.

Keep Pixi inside the lazily loaded experiments that use it. The reading page renders a static labeled example and explanation in server HTML. Start paused and support keyboard controls, reset, and step. Pause active work when the page is hidden or the experiment is offscreen, and release rendering resources on unmount. Use the existing visualization approach for static diagrams and charts.

## First review

Open `/learn`, select Machine learning, and open the perceptron lesson. Try moving the threshold past 0.57 and resetting it, then check the lesson in both site themes and in the mobile layout.
