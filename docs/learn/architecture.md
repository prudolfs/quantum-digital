# Learn architecture

`/learn` runs inside the existing TanStack Start app. TanStack Start owns the route tree, server rendering and route loaders. Learn owns the lesson catalog, lesson pages and experiments. The library includes machine learning, software engineering, and animation and physics. See the [Learn plan](../learn-plan.md) for milestones and the [website architecture](../architecture.md) for the current system.

Section 06 on the homepage links to `/learn`. The header keeps Work and Services prominent. The filtered catalog supplies the public sitemap and `/llms.txt`. Every published page has a canonical URL, description, social metadata and a structured link to the publisher. Articles also expose their author, subject, level and interactive sections as JSON-LD. The [discovery test](../../e2e/discovery.spec.ts) checks the URLs against server-rendered pages, including the examples used by chat.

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
    learn.$subject.topics.$.tsx
  content/
    learn/
      machine-learning/
      software-engineering/
      animation-and-physics/
  modules/
    learn/
      index.ts
      catalog.ts
      catalog.server.ts
      navigation.tsx
      lesson-page.tsx
      experiments/
```

| Location             | Responsibility                                                                                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/routes/`        | Bind URLs to pages. Read route params, call the catalog, handle missing entries and set page metadata.                                                          |
| `src/content/learn/` | Store publishable Markdown and subject metadata in Git. Subject metadata owns path placement and lesson order.                                                  |
| `src/modules/learn/` | Own content discovery, validation, ordering, navigation, rendering and the experiment implementations. Begin with a few files and group internals as they grow. |
| `src/components/ui/` | Provide the site's existing UI primitives to Learn. Keep lesson-specific components inside Learn until another feature needs them.                              |

The canonical lesson URL includes a subject and lesson slug. Browse paths under `/learn/$subject/topics/` can include one nested path level. Moving a lesson between paths within its subject preserves its URL. The catalog reserves the lesson slug `topics` for the browse prefix. See the [Learn information architecture](information-architecture.md) for path placement and responsive navigation.

## Module interface

Routes import page components, loaders and head metadata from `@/modules/learn`. The catalog runs behind Start server functions. It validates metadata and selects published subjects, topics and lessons before returning serializable page data. The routes translate a missing catalog entry into a 404. Learn pages load on demand. The hero figures ship inline with the library. Experiment modules load by ID with the lesson, including the first frame and control layout. The launch scene keeps its SVG in place while canvas adds a trail during playback.

## Markdown lessons and code examples

Lessons are plain Markdown. During dev and build, the `?lesson` import renders repository-authored Markdown with TanStack Markdown and highlights code fences with Shiki. The grammar set covers JavaScript, TypeScript, JSX, TSX, Python and Rust. Other fences display as plain code. Night Owl and Night Owl Light share token markup and follow the site's theme setting, with a few token colors adjusted for readability. The catalog serves the rendered HTML, so syntax colors are present in the initial response and the tokenizers stay out of the Worker and browser bundles. [TanStack Markdown rendering](https://tanstack.com/markdown/latest/docs/core-concepts/rendering) · [Shiki dual themes](https://shiki.style/guide/dual-themes)

Use single dollar signs for inline equations and put display equations between standalone double-dollar lines. The Markdown import uses KaTeX to render native MathML at build time, so equations are readable in the initial HTML. [TanStack Markdown extensions](https://tanstack.com/markdown/latest/docs/guides/extensions) · [KaTeX output options](https://katex.org/docs/options.html)

Each subject has an ordered `subject.ts` file next to its Markdown lessons. It declares browsable paths and each lesson’s title, slug, summary, introduction, difficulty, publication status and ordered `experiments` array. Place each lesson once, directly under a path or under one of its named sections. Sections share the path URL. Start article headings at level two because the page renders the title. The catalog exposes only published lessons. [Machine learning subject definition](../../src/content/learn/machine-learning/subject.ts)

### Placing experiments

Every published lesson requires at least one experiment. Drafts may omit the field. Register each ID in [ids.ts](../../src/modules/learn/experiments/ids.ts) and its module in [experiment.tsx](../../src/modules/learn/experiments/experiment.tsx). List the IDs in reading order in the lesson metadata. For example, [Velocity and acceleration](../../src/content/learn/animation-and-physics/position-velocity-and-time.md) declares `experiments: ['velocity-launch', 'ship-thrust']`. Put each marker on its own line between prose blocks, adjacent to the question it answers.

```md
Predict the path of a launch.

<!-- learn:experiment velocity-launch -->

What happens when thrust points across the ship’s current velocity?

<!-- learn:experiment ship-thrust -->

Compare the velocity just before and after the engine cuts out.
```

The first marker also accepts the original `<!-- learn:experiment -->` spelling. A single lab without a marker appears immediately after the introduction. Multiple labs require explicit placement. The catalog rejects unknown or repeated IDs, mismatched order, empty prose blocks and conflicting anchors. Code fences keep marker examples literal.

The machine-learning labs share chart and range-control primitives. Forward and backward propagation also share the same model and network diagram. New labs server-render the initial figure and values, then enable the controls after hydration. Fenced snippets remain text. [TanStack Markdown syntax profile](https://tanstack.com/markdown/latest/docs/core-concepts/syntax-profile)

## Experiment loading and playback

Link to the first lab with `#experiment`. Later labs use `#experiment-<id>`, such as `#experiment-ship-thrust`. Keep the article outside the lab’s Suspense and error boundaries. The server renders the controls and first figure together. A failed interactive import keeps the measured frame height and offers a local retry that preserves neighboring experiments. Keep the module local to the experiment so a failed import never triggers an automatic route reload.

Stream, velocity, frame timing and ship thrust each create an independent clock with the shared playback hook. Only advance simulated time while playback is requested, the lab intersects the viewport and the document is visible. Stop the frame loop on cleanup and start with a fresh timestamp on return. The launch uses a 2D canvas trail over the same model as its SVG path. No persistent WebGL resources are allocated.

### Physics scenes

The [shared SVG stage](../../src/modules/learn/experiments/stage.tsx) for physics and machine learning shares the range, reset and playback controls. A scene declares its question, controls, optional gesture handling and a function that computes the diagram and measurements from those inputs and simulated time. The native SVG stage uses a 560 × 300 coordinate system. Three.js vectors and rotations drive the projected cube, lighting normals and camera ray tests. Small deterministic scenes keep the first frame available in server HTML. Camera and audio labs use synthetic signals without device access.

The [learning models](../../src/modules/learn/experiments/ml-models.ts) keep datasets, initialization and sampling deterministic. The [software scenarios](../../src/modules/learn/experiments/software/scenario.tsx) compute a diagram and a live result from ranges, choices, text and action history. Reserve enough space for each result at narrow widths. Keep simulated service calls, model responses and device events local and reproducible.

On client navigation the lesson loader prepares the destination’s experiment modules before committing its content. Direct loads retain server-rendered figures while individual modules hydrate. For Three.js projections, the lab boundary waits until the frame is within 480 CSS pixels of the viewport before requesting the module. This also handles a direct link to a figure further down the page. The observer tracks the frame even when its SVG arrives in a later streamed segment. Browsers without IntersectionObserver request the module immediately. The catalog coverage test in [the Learn suite](../../e2e/learn.spec.ts) walks the published directory and checks server output, registered IDs and unique anchors. It visits every experiment link and verifies a rendered figure and an enabled control. When adding a lab, include an interaction test that changes a meaningful input, observes the consequence and resets it. For stacked labs, also verify that changing or resetting one leaves the others intact after scrolling away and returning.

## Animation and physics examples

The 29 animation lessons show complete TypeScript examples for separate Vite practice projects. The [foundation scene helper](../../src/content/learn/animation-and-physics/motion-pixijs-and-typescript.md#shared-pixijs-scene) sets up the canvas, stage, and pointer input. The [advanced setup](../../src/content/learn/animation-and-physics/advanced-collision-detection.md#run-the-examples) adds an explicit renderer choice for the shader lesson. The foundational 3D chapters use Canvas 2D with their own projection and drawing code.

Learn renders the examples as highlighted code. The Animation and physics slide shares the lesson’s trajectory calculation. Its horizontal velocity is fixed so the reader can aim using one control. The velocity lesson also includes a short interactive launch scene. See the [Phase 18 review](phase-18.md).

## First review

Open `/learn`, select Machine learning, and open the perceptron lesson. Try moving the threshold past 0.57 and resetting it, then check the lesson in both site themes and in the mobile layout.

## Experiment keyboard controls

Use native range keys for precise values and Space or Enter on focused buttons. Keep playback local to the active lab. Phase 18 needs no global shortcuts. If a later exercise needs several simultaneous commands, evaluate [TanStack Hotkeys](https://tanstack.com/hotkeys/latest/docs/framework/react/reference/functions/useHotkey) with a focusable scene ref as the target and an explicit enabled state. Show the bindings alongside equivalent touch controls. Leave text entry, sliders, page scrolling and browser shortcuts alone.
