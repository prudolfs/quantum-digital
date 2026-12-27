# Learn Platform — Implementation Plan

## Project vision

Build a free, visual learning library for working engineers at `/learn` on Quantum Digital. A reader who returns once or twice a year should be able to recover the mental model behind familiar technology and use it to predict behavior, diagnose problems and review code produced by coding agents.

Favor mechanisms that stay useful across framework and tooling changes. Introduce syntax, API recipes and performance techniques when they help explain a concrete engineering decision. Start with one problem and develop it across a lesson sequence so each new concept answers a question the reader already has.

## Editorial principles

- Give each lesson a question the reader can answer by the end. Explain why the problem exists before introducing the mechanism.
- Where an experiment helps, ask the reader to predict an outcome, change one input, and explain what they observe. Connect the result to a debugging or code review decision where it fits.
- Introduce prerequisites at the point of use. Keep the main explanation short enough for a refresher and link to deeper lessons or references.
- Use matching values in the explanation, code and visualization so readers can trace the same example across them.
- Use working notes as editorial input. Write original explanations, examples and visuals, and credit external material where it informs the lesson.
- Give lessons stable links and a clear sequence. Release useful slices as they are ready for review.
- Keep lesson prose and basic navigation available in the initial HTML. Interactive graphs, labs and carousel controls can rely on JavaScript.

## Curriculum scope

The topics below guide editorial decisions. The phase checklists track concrete deliverables.

See the [Learn information architecture](learn/information-architecture.md) for proposed subject and path placement, responsive breadcrumbs, local lesson navigation and URL compatibility.

### Software engineering

- **React.** Start with why React exists and how components describe UI from state. Cover data flow, state ownership, identity and keys, and when effects synchronize with something outside React. Introduce `useMemo` and `useCallback` when a measured performance case calls for them.
- **React Native.** Carry the React model onto devices. Use a virtualized list to examine which state survives when rows unmount, then explore native boundaries and platform behavior where they affect an engineering decision.
- **Node.js.** Start with how the event loop handles I/O and how CPU-heavy JavaScript delays other work. Follow with streams and backpressure. Use HTTP handlers as a setting for the examples and keep framework setup brief.
- **Applied engineering.** Keep the existing lessons on architecture, feature and service boundaries, retries, validation, Rust migration, and AI workflows and evaluation. Use them as follow-ups to the relevant foundations. Bun, Python, FastAPI, LangChain and LangGraph can illustrate decisions in those lessons. Give a tool a dedicated lesson when there is a reusable concept to teach.

See the [software engineering path](learn/software-engineering/README.md) for the existing lesson map and planned foundations.

### Machine learning and AI

- **Neural networks under the hood.** The sequence covers perceptrons, weights and biases, activations, the forward pass, loss, gradient descent, backpropagation and generalization. It ends with an original worked example that follows a small network from prediction through a parameter update to evaluation on unseen data. [Machine-learning path](learn/machine-learning/README.md) · [Michael Nielsen’s _Neural Networks and Deep Learning_](https://web.archive.org/web/20250831152854/http://neuralnetworksanddeeplearning.com)
- **Later topics.** Deep learning architectures, attention and language model internals are candidates for follow-on paths. Embeddings, retrieval, tool calling and workflow evaluation belong with applied AI.

### Animation, physics and computer graphics

- Start with one object. Use position, velocity, acceleration and elapsed time to explain how motion becomes a TypeScript update function. Let readers compare what happens at different frame rates.
- Build toward bounce, friction, forces and mass, springs and easing, collisions, and particle systems. Introduce the math when it lets the reader produce or explain a new kind of motion.
- Use original TypeScript examples and simulations. Keep simulation math readable on its own and use PixiJS for a continuously rendered 2D scene when it makes the result clearer. [PixiJS](https://pixijs.com/8.x/guides/components/application) · [PixiJS React](https://react.pixijs.io/getting-started/)
- Editorial inspiration comes from Keith Peters’ _Foundation ActionScript 3.0 Animation: Making Things Move!_ and _AdvancED ActionScript 3.0 Animation_.

### External learning resources

- **Databases.** [Database School](https://databaseschool.com/)
- **Three.js.** [Three.js Journey](https://threejs-journey.com/)

### Visualization approach

- Use React and SVG for simple diagrams and interactive controls. Consider D3 for custom data-driven visuals and TanStack Charts for structured time series, comparisons or training metrics when a lesson needs them. [D3.js](https://d3js.org/) · [TanStack Charts](https://tanstack.com/charts/latest)
- Keep experiment logic separate from lesson content. Reuse visualization components when the same model or presentation serves multiple lessons.
- Provide responsive layouts and named keyboard-accessible controls. Use a written observation or opening figure to introduce the experiment when it helps the reader.

## Technical direction

During development, open `/learn` directly for testing. Keep it out of homepage links, site navigation and the sitemap, with `noindex` on the preview. Add public discovery when the learning section is ready to launch.

Use the existing TanStack Start app, React, Tailwind and shadcn/ui. Keep working drafts and Markdown lessons with structured metadata in Git. Give lessons stable URLs and group Learn behavior under `src/modules/learn/`, with a small public interface for routes. The [Learn architecture](learn/architecture.md) describes the content conventions and module boundaries. Revisit persistence, accounts, progress tracking and content-management tools when a lesson or publishing workflow requires them.

## Implementation phases

Completed phases record the work delivered to the preview. A checked task describes that deliverable's scope. Mark pending tasks as they are completed and pause after each phase for review before starting the next.

### Phase 1 — Organize the learning material

The [machine-learning path](learn/machine-learning/README.md) records the source inventory, lesson order, gaps and proposed experiments.

- [x] Draft the software engineering path around architecture, code structure and practical examples.
- [x] Document the proposed `/learn` module boundaries.
- [x] Identify the existing machine-learning content and related notes.
- [x] Group the machine-learning material into topics and potential lessons.
- [x] Identify gaps, duplicated material and explanations that need updating.
- [x] Decide which concepts benefit most from diagrams, animations or experiments.
- [x] Keep a clear distinction between original material, personal notes and external references.

### Phase 2 — Define the content model and learning experience

- [x] Define the first Markdown content structure and its companion metadata in [Learn architecture](learn/architecture.md).
- [x] Define the hierarchy of subjects, topics, and lessons.
- [x] Define the lesson structure around an explanation, diagram or experiment, code example, observation and references.
- [x] Draft the [Learn design proposal](learn/design.md), including light and dark palettes and page wireframes.
- [x] Agree on the design direction before implementing the library, subject and lesson layouts.
- [x] Use a catalog-validated experiment ID in lesson metadata to select the React experiment.
- [x] Document the authoring and publishing conventions.

### Phase 3 — Build the initial platform

First review checkpoint covers a complete path from the library to one experiment. Review it before expanding the learning path in Phase 4.

- [x] Add a direct-access preview at `/learn` without homepage navigation or public discovery.
- [x] Build the library and machine-learning subject overview.
- [x] Implement subject, topic and lesson navigation based on the published catalog.
- [x] Render the first lesson with TanStack Markdown, including headings, links and fenced code.
- [x] Add the perceptron threshold experiment with a readable server-rendered figure and explanation.
- [x] Check navigation, unpublished URLs, responsive layouts, both themes, keyboard controls and JavaScript-free reading.

Add further experiment types, callout and code treatments, and charting tools when the relevant lesson needs them. Pilot PixiJS when the animation and physics path starts.

### Phase 4 — Publish the first machine-learning learning path

The seven-lesson [machine-learning path](learn/machine-learning/README.md) is available in the direct-access preview. Its subject page is `/learn/machine-learning`.

- [x] Organize the existing neural-network and machine-learning notes into a coherent learning path.
- [x] Introduce the perceptron, weights, bias and activation functions before moving to a small network.
- [x] Write original explanations and examples, crediting external references where they inform a lesson.
- [x] Build an interactive perceptron as the first platform slice.
- [x] Build a step-through visualization for forward propagation.
- [x] Build experiments for squared error and gradient descent.
- [x] Explain backpropagation with a reverse trace and a numerical gradient check.
- [x] Add an evaluation lab with training, validation and held-out test data.
- [x] Add practical examples and further reading to each lesson.
- [x] Review the lesson sequence, numerical examples, keyboard controls and JavaScript-free reading before the next phase.

### Phase 5 — Add practical software-engineering topics

The [software engineering path](learn/software-engineering/README.md) is available in the direct-access preview at `/learn/software-engineering`.

- [x] Develop the architecture and code structure draft into a lesson about dependency direction, module depth and package boundaries.
- [x] Develop the interface architecture draft into practical React and React Native lessons.
- [x] Develop the service architecture draft into Node.js, Bun, Python and FastAPI examples.
- [x] Develop the AI workflow draft into lessons on structured outputs, retrieval, tool boundaries and evaluation, with a LangChain structured-output example and a LangGraph workflow sketch.
- [x] Add a Rust migration lesson with a stable validation contract and shared parity fixtures.
- [x] Add cross-links between related concepts and technologies.
- [x] Verify the subject navigation, lab interactions, code highlighting and JavaScript-free reading before the next phase.

### Phase 6 — Align the curriculum and plan navigation

- [x] Record the audience, editorial priorities, scope and review order in this plan.
- [x] Map the existing software engineering lessons to their role as applied follow-ups and document the machine-learning capstone gap.
- [x] Document the proposed subject and path hierarchy, placement of existing lessons, and navigation at narrow and wide widths.

### Phase 7 — Implement and review the subject and path hierarchy

- [x] Extend the catalog and browse pages for ordered paths, with an optional nested path level. Place the existing lessons and preserve their URLs.
- [x] Add a [hero carousel](learn/design.md#library-hero) to `/learn` that showcases every available top-level subject with a short description and a link to its overview.
- [x] Derive desktop and compact mobile breadcrumbs from catalog ancestry.
- [x] Scope the desktop rail, mobile lesson disclosure and previous/next links to the current path.
- [x] Verify carousel coverage, deep links, hidden drafts, long paths, keyboard access and both themes. With JavaScript disabled, verify reading and basic navigation.

Pause for review in the direct-access preview before adding the foundation pilots.

### Phase 8 — Pilot the React and Node.js foundations

- [x] Add a React foundations lesson on why React exists, components, state ownership and identity. Build a list-reorder experiment where the reader predicts what happens to a draft with different keys.
- [x] Add a Node.js foundations lesson on the event loop. Build a comparison that shows how a CPU-heavy handler affects an unrelated request while a handler waiting on I/O lets other work proceed.
- [x] Link each pilot to its existing applied follow-up and verify lesson order, keyboard use and the static explanation in the direct-access preview.
- [x] Review the two pilots for conceptual progression and usefulness as a refresher before expanding the path.

Pause for review of the [foundation pilots](learn/software-engineering/README.md#foundation-pilots-in-the-preview) before starting Phase 9.

### Phase 9 — Extend the software-engineering foundations

- [x] Add a React Native foundations lesson on state lifetime in a virtualized list. Let readers compare what happens to an unsaved draft when a row unmounts and state lives in the row or above the list.
- [x] Follow the Node.js event-loop lesson with a streams and backpressure lesson that compares a fast producer with a slow consumer.
- [x] Connect both lessons to the existing applied material and review the updated paths in the preview.

Pause for review before starting the machine-learning capstone in Phase 10.

### Phase 10 — Connect the machine-learning sequence

- [x] Add an original capstone using one small network and dataset. Trace a prediction, calculate the loss, follow one gradient and parameter update, and check the trained network on unseen inputs.
- [x] Link the capstone to the seven existing lessons and verify that the prose, code and experiment use the same values.
- [x] Review the full sequence from the first perceptron lesson through the capstone.

Pause for review before starting the TypeScript motion path in Phase 11.

### Phase 11 — Pilot the TypeScript motion path

- [x] Add a motion subject and its first lesson on position, velocity, acceleration and elapsed time using one moving object.
- [x] Build an experiment comparing frame-based and elapsed-time updates at different frame rates. Show the TypeScript update and pilot PixiJS for the rendering.
- [x] Review the lesson and the experiment before choosing follow-ups on bounce, friction or springs.

Pause for review of [Make motion independent of frame rate](../src/content/learn/animation-and-physics/position-velocity-and-time.md) before starting Phase 12.

### Phase 12 — Add external learning-resource pages

- [ ] Add a database resource page linking to [Database School](https://databaseschool.com/).
- [ ] Add a Three.js resource page linking to [Three.js Journey](https://threejs-journey.com/).
- [ ] Describe what each external course covers and when a Learn reader might want to visit it.

## Ongoing maintenance

- Use learner feedback and engineering experience to choose new lessons and clarify existing explanations or experiments.
- Keep references and code examples current.
- Maintain the published library as a free learning resource.
