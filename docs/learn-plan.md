# Learn Platform — Implementation Plan

## Project vision

Build a free, visual learning library for working engineers at `/learn` on Quantum Digital. A reader who returns once or twice a year should be able to recover the mental model behind familiar technology and use it to predict behavior, diagnose problems and review code produced by coding agents.

Favor mechanisms that stay useful across framework and tooling changes. Introduce syntax, API recipes and performance techniques when they help explain a concrete engineering decision. Start with one problem and develop it across a lesson sequence so each new concept answers a question the reader already has.

## Editorial principles

- Give each lesson a question the reader can answer by the end. Explain why the problem exists before introducing the mechanism.
- Keep articles condensed. Include at least one interactive section in every published lesson. Ask the reader to predict an outcome, change one input, and explain what they observe. Connect the result to a debugging or code review decision where it fits.
- Introduce prerequisites at the point of use. Give returning readers a short opening summary and clear section headings so they can find the detailed explanation they need.
- Use matching values in the explanation, code and visualization so readers can trace the same example across them.
- Use working notes as editorial input. Write original explanations, examples and visuals, and credit external material where it informs the lesson.
- Give lessons stable links and a clear sequence. Release useful slices as they are ready for review.
- Design and review Learn with JavaScript enabled. Give readers full control of live visuals and keep their place as scenes load and change. Serve article text, equations and code in the initial HTML as a reading fallback if scripts fail. This fallback requires no equivalent controls or simulations and must never limit the interactive design.

## Curriculum scope

The topics below describe the initial curriculum through Phase 11. Phases 12–19 define its book-based replacement.

See the [Learn information architecture](learn/information-architecture.md) for proposed subject and path placement, responsive breadcrumbs, local lesson navigation and URL compatibility.

### Software engineering

- **React.** Start with why React exists and how components describe UI from state. Cover data flow, state ownership, identity and keys, and when effects synchronize with something outside React. Introduce `useMemo` and `useCallback` when a measured performance case calls for them.
- **React Native.** Carry the React model onto devices. Use a virtualized list to examine which state survives when rows unmount, then explore native boundaries and platform behavior where they affect an engineering decision.
- **Node.js.** Start with how the event loop handles I/O and how CPU-heavy JavaScript delays other work. Follow with streams and backpressure. Use HTTP handlers as a setting for the examples and keep framework setup brief.
- **Applied engineering.** Keep the existing lessons on architecture, feature and service boundaries, retries, validation, Rust migration, and AI workflows and evaluation. Use them as follow-ups to the relevant foundations. Node.js, Python, FastAPI, LangChain and LangGraph can illustrate decisions in those lessons. Give a tool a dedicated lesson when there is a reusable concept to teach.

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
- **AI coding agents.** [AI Hero](https://www.aihero.dev/)

### Visualization approach

- Make teaching visuals playable by default. Give the reader an obvious first move, immediate feedback and a way to try the opposite. Use a still image as a first frame or annotation. Keep a figure static only when interaction adds no insight.
- Share deterministic model state across the opening frame, interactive scene, accessible readings and worked example. Use shadcn/ui for labeled controls and Motion for transitions. Prefer SVG for inspectable geometry, D3 for custom data views, TanStack Charts for linked series, PixiJS for 2D simulations and Three.js with React Three Fiber and Drei for spatial exploration.
- Check app dependencies before choosing a renderer. The book’s PixiJS examples run separately. Load heavy renderers only for the scenes that use them. Use Vector Craft for original symbols, Photo Craft for raster assets and Blender (local MCP on port 9876) for models or rendered previews where depth matters.

## Technical direction

Keep the library reachable from the homepage. Reserve the header for the business navigation. Include published pages in the sitemap and `/llms.txt`. Exclude drafts from lists, discovery and public routes.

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

Pause for review of the motion pilot before starting Phase 12.

### Phase 12 — Map book chapters to Learn lessons

The interview-prep books are already condensed. Their chapters form the body of the Learn lessons. Carry over as much of each chapter as possible, including the explanations, worked examples, code, figures, exercises and expected results where present. Keep the author's wording and sequence where they fit. Use the existing subjects and paths to organize the material, and split a long chapter into linked lessons when that makes it easier to navigate.

Replace the current Software engineering and Animation and physics lesson collections with the book-based curriculum. Retire their old lesson content and labs as each path is replaced. Keep the existing Machine learning lessons, capstone and labs, and extend them in Phase 16. Use the existing Learn platform and subject hierarchy. See the [chapter and URL map](learn/book-integration.md).

- [x] Inventory the nine eligible books in `../interview-prep/books`. Skip `neural-networks-and-deep-learning` and include `neural-networks-and-deep-learning-python` in the Machine learning inventory.
- [x] Map all 89 eligible chapters and their sections to Learn lessons. Record prerequisites and cross-links, including where related material belongs across paths.
- [x] Map the existing lesson URLs to their replacements where the topics correspond. Record which URLs are retired during rollout and which Machine learning lessons remain.
- [x] Import the first React chapter at the existing components lesson URL and the second chapter at a new URL. Preserve both chapter bodies and add Learn metadata, introductions, navigation and standalone setup instructions. Retire the old React identity lab.
- [x] Compare the two samples with the source chapters, run all three code examples, and verify both sample URLs and lesson navigation in the direct-access preview.

Pause for review of the [chapter and URL map](learn/book-integration.md) and the two React samples before starting Phase 13.

### Phase 13 — Expand Frontend and mobile

- [x] **React (`react`).** Publish the nine-chapter path, including the two Phase 12 imports. Cover forms and validation, effects and server state, rendering performance, typed routing and SSR, testing and project structure, and browser integrations. Include the Vite practice project setup.
- [x] **React Native (`react-native`).** Publish the nine-chapter path with Expo setup, native layout, navigation, forms, offline data, rendering and gestures, device capabilities, testing and delivery. Replace the old lesson bodies at their mapped URLs and retire the virtualized-list lab.
- [x] Cross-link shared React concepts. Verify all 18 lesson pages and their chapter order in the preview, and run representative React examples in the browser. The Expo examples cover device behavior and include their native setup requirements.

Pause for review of the React and React Native paths before starting Phase 14.

### Phase 14 — Expand Backend services

- [x] **Node.js and Hono (`node`).** Publish the nine-chapter Node.js and Hono path with standalone setup, from runtime configuration through streams, HTTP and data, workers, real-time transports, reliability, testing and deployment. Replace the old lesson bodies and retire their labs and obsolete URLs.
- [x] **Python and FastAPI (`python`).** Publish the nine-chapter Python service path with standalone uv setup, from configuration and async concurrency through validation, dependencies, storage, authentication, streaming, testing and deployment. Keep the existing FastAPI URL for the catalog example.
- [x] Cross-link the runtime paths at cancellation, backpressure, transactions and retries. Verify all 18 lesson pages and their order in the preview. Exercise the service examples with local fixtures, including successful requests and validation, cancellation, rollback and connection handling.

Pause for review of both backend paths before starting Phase 15.

### Phase 15 — Build out Applied AI

- [x] **AI Engineering (`ai-engineer`).** Publish the nine-chapter documentation-assistant path on model boundaries, hybrid retrieval, citations, tool authority, delivery, evaluation and operations. Replace the old workflow and evaluation lesson bodies and retire the retrieval lab.
- [x] **LangChain and LangGraph (`langchain`).** Publish the nine-chapter follow-on path on chat messages, structured output, scoped tools, checkpoints, durable approvals, retrieval, FastAPI streaming, testing and operations.
- [x] Cross-link the framework-independent lessons and their LangChain implementations. Verify all 18 lesson pages and their sequence in the preview. Run both fixture suites with scripted responses and tracing disabled.
- [x] Retire the older Architecture and code structure and Rust migration lessons as the software engineering rollout finishes.

Pause for review of the two Applied AI paths before starting Phase 16.

### Phase 16 — Extend Machine learning from foundations to deep networks

- [x] **Neural Networks and Deep Learning with Python (`neural-networks-and-deep-learning-python`).** Keep the existing Neural networks foundations, worked capstone and labs as the entry point. Add a three-chapter Python digit-classifier path with shared setup, batch backpropagation, regularization and held-out evaluation. Link back to the foundations where the book revisits those concepts.
- [x] Add a three-chapter Deep learning path covering universal approximation, gradient scale through depth, and convolutional networks. Keep the source examples and render the book's equations in the initial HTML.
- [x] Run all six Python examples on CPU and verify finite-difference gradients, dataset and tensor shapes, and training and evaluation results. Check the capstone handoff, the six new lessons in order, and all 39 equations at a narrow width with JavaScript disabled.

Pause for review of the Python and Deep learning paths before starting Phase 17.

### Phase 17 — Expand Animation and physics

- [x] **Foundation Animation with PixiJS and TypeScript (`foundation-pixijs-animation`).** Publish all 19 chapters across Motion in TypeScript, Simulation, and Graphics with the shared PixiJS setup. Replace the frame-rate pilot with the book material on velocity and acceleration.
- [x] **Advanced Animation with PixiJS and TypeScript (`advanced-pixijs-animation`).** Publish all 10 chapters across Spatial simulation and Advanced graphics. Include the advanced scene helper and link back to the relevant foundations for collisions, projection, integration, and easing.
- [x] Verify all 29 lessons and their order in the preview. Type-check and run the standalone examples, including fixed-input and fixed-step checks and simulated camera and microphone inputs. Use a static velocity figure and short worked explanations to clarify vector components and rendering order.

**Current position.** Phases 1–17 delivered the preview curriculum, navigation and first labs. Phases 18–19 delivered the interaction prototypes and article experiments. Phase 20 delivered the interactive library and directory. Phase 21 refined lesson navigation, motion and the closing section. Phase 22 completed interactive coverage for every lesson. Phase 23 added public discovery and reviewed the production build locally. Earlier checks describe the preview at that time. Going forward, JavaScript-disabled testing covers article readability only.

### Phase 18 — Prototype interactive visuals and stable loading

- [x] Walk the three subjects and five Animation and physics paths. Map each lesson to the hidden state, timing or spatial relationship worth exploring. Record the reader’s prediction, first action, observable result and follow-up challenge. Start with one working example per subject.
- [x] **Software engineering.** Drag producer and consumer rates on a live stream timeline. Show queued bytes and blocked writes together. Toggle backpressure and replay the same burst. Try a second trace where changing retrieval depth reveals which evidence reaches an answer.
- [x] **Machine learning.** Drag a decision boundary through samples and inspect the changing predictions. Fork a training run from the same seed, change the learning rate and scrub both loss curves together.
- [x] **Animation and physics.** Launch an object by dragging its velocity vector. Leave a ghost trajectory for comparison, then change one component and replay. Step through a collision or orbit a projection scene to inspect depth.
- [x] Prototype the loading sequence on the perceptron and one canvas scene. Send article HTML and a deterministic SVG or pre-rendered poster matching the initial simulation state. Reserve responsive space for the scene, controls, captions and results in the server layout. Use a same-size skeleton if a frame is unavailable. Keep loading and retry feedback inside that space.
- [x] Preload the visible hero and prepare labs near the viewport. Keep the opening frame until the live renderer draws, then swap in place. Delay scripts, fonts and assets independently in review. Compare the position of the next paragraph before and after each swap. Reject any visible jump.
- [x] Review desktop and phone recordings. Select prototypes readers can discover, change, understand and repeat without a walkthrough. Record which interaction patterns can serve other lessons.

[Review the five experiments, loading measurements and lesson inventory](learn/phase-18.md). Native controls cover the prototype keyboard interactions. See the [shortcut decision](learn/architecture.md#experiment-keyboard-controls) before adding custom bindings.

### Phase 19 — Build the article experiments

- [x] Integrate selected prototypes alongside the relevant explanation. Audit existing labs for the same level of interaction. Give each a concrete starting challenge, direct manipulation, precise keyboard controls, live values with units, and reset. Add pause, single-step, scrub, replay and baseline comparison where they help readers investigate.
- [x] Let readers explore extreme inputs and recover in one action. Keep labels and readouts anchored as values change. Use text and shape alongside color. Match the lesson’s numbers and test the model against worked examples.
- [x] Pause rendering offscreen and in hidden tabs. Preserve the reader’s inputs on return. Release timers, listeners and GPU resources on navigation. Check coarse pointers, keyboard focus, both themes and reduced motion on narrow and wide layouts.
- [x] Extend `e2e/learn.spec.ts` with delayed-load checks for both SVG and canvas. Measure the document position of text below the lab through hydration, first draw, interaction, reset and failed asset loading. Check deep links and restored scroll positions. Keep the article readable if the lab fails.

**Review the experiments.** Append `#experiment` to any of the 11 lab lesson URLs. The [Phase 18 inventory](learn/phase-18.md) remains a list of ideas for the wider curriculum.

| Lesson                                               | Try this                                                               |
| ---------------------------------------------------- | ---------------------------------------------------------------------- |
| `machine-learning/perceptron`                        | Drag the boundary through Sample A, then test the tie at 0.57.         |
| `machine-learning/activation-functions`              | Drag across zero and compare the three outputs.                        |
| `machine-learning/forward-propagation`               | Select the hidden layer, then change the first input.                  |
| `machine-learning/loss-functions`                    | Shrink A’s square to zero and explain the remaining mean error.        |
| `machine-learning/gradient-descent`                  | Choose a starting weight and compare rates of 0.20 and 1.05.           |
| `machine-learning/backpropagation`                   | Trace the layers in reverse and pull the numerical probes apart.       |
| `machine-learning/generalization`                    | Scrub both validation curves. The square marks the comparison run.     |
| `machine-learning/train-a-small-network`             | Step through the update and choose a checkpoint on the plot.           |
| `software-engineering/node-streams-and-backpressure` | Drag through time and compare the solid and dotted queue traces.       |
| `software-engineering/ai-hybrid-retrieval`           | Select a source to send it and every higher-ranked source.             |
| `animation-and-physics/position-velocity-and-time`   | Save a launch and race the saved position after changing the velocity. |

Checked the production preview in Chromium at 320 and 1280 pixels in light and dark themes with reduced motion and emulated touch at the narrow width. The desktop and mobile Learn tests cover delayed and failed SVG and canvas module requests, reading position, navigation, playback suspension and worked examples. Physical device review remains part of publication readiness.

### Phase 20 — Polish the Learn hero and directory

- [x] Replace the catalog sketch, threshold preview and velocity diagram with compact working versions of the three experiments. Give each slide one inviting gesture and a clear subject link. Keep a stable footprint across slides at each breakpoint, including long titles.
- [x] Auto-advance the carousel without scrolling the document or moving focus. Replace previous/next arrows with subject-labeled dots, an active indicator and a pause/resume control. Support keyboard and swipe without stealing scene drags or vertical scrolling. Pause on hover, focus, offscreen and hidden tabs. Stop after manual selection or experimentation until resumed. Disable autoplay with reduced motion.
- [x] Align the directory and overview rows to the same content edges as the hero and page headings. Draw a distinct symbol for each subject using the queue, boundary and vector motifs. Align icon, title, summary and trailing action across wrapped rows. Check full-row focus, touch targets and narrow-screen gutters.
- [x] Update carousel tests for timed rotation, pause rules, dot selection, touch, subject links and stable directory position across every slide.

**Review at `/learn`.** Leave the pointer outside the hero for eight seconds to see rotation. Move the threshold past 0.57, reduce the write rate to avoid a pause, or aim for the ring by changing vertical velocity. Use the dots to revisit an experiment with its settings intact. Press Play to resume rotation.

#### Library and article polish

- [x] Remove both carousel rules and retain separators only between list items. Loop the active scene’s trace independently of slide rotation. Pause the trace while the pointer is over the scene, suspend it offscreen or in a hidden tab, and respect reduced motion.
- [x] Give the three subjects, 17 paths and 97 lessons distinct SVG symbols. Use the site’s Motion reveals for list items and let mobile descriptions use the full row. Checked matching row heights and horizontal overflow across the library, subjects and paths at ten viewport widths from 320 to 1280 pixels.
- [x] Review all 97 lessons and compare the 89 mapped chapters and shared setup material with the [integration map](learn/book-integration.md). Keep printed page references in that map. Replace chapter-number instructions with named lesson links, retain public resources and credits, and standardize worked values and inline expressions.

The directory stayed at the same document position across all three slides at 320, 390, 761, 1024 and 1440 pixels in the initial review. Checked both themes and emulated mobile gestures in Chromium. Physical device review remains in Phase 23.

Pause for review before Phase 21.

### Phase 21 — Refine lesson navigation, motion and footer

- [x] Redesign the sticky desktop rail. Make the path title a clear, compact overview link with natural wrapping. Separate section labels from lesson links through spacing, weight and indentation. Keep the blue current-lesson rule and visible focus.
- [x] Open the current section on entry and route changes. Opening a sibling closes the previous one. Allow closing the last open section. Keep scrolling local to the rail. Test long paths, back/forward navigation and the mobile disclosure.
- [x] Reuse `PageReveals` and `data-page-reveal` for selected introductions, subject rows, figures and the closing section. Animate the explanation inside a figure as it comes into view. Keep prose visible, sticky containers stationary and reader-chosen state intact on re-entry. Skip decorative motion with reduced motion enabled.
- [x] Adapt `ConversationSection` above the site footer on Learn routes. Supply Learn copy and explicit children to replace the default chat link. Invite readers to try a first experiment on the library, start a path on overviews or explore a related challenge after a lesson. Avoid duplicating lesson navigation. Verify every destination stays in Learn.

Checked keyboard toggling and browser history in desktop and mobile Chromium. The two menus use independent disclosure groups. Figure captions reveal once while the controls and article stay in place. Checked all 118 Learn pages and 25 distinct closing destinations, including experiment anchors and overlap with adjacent lessons.

Pause for review before Phase 22.

### Phase 22 — Give every article an interactive section

Use the [article checklist and experiment briefs](learn/phase-22.md) in curriculum order. The preview starts with 11 embedded labs in 97 articles. Build the missing 86 and review the existing 11. Every published lesson must teach at least one idea through reader input and a visible result.

#### 22A — Support multiple experiments and prove the pattern

- [x] Extend the single experiment field and Markdown split to support ordered, named placements between prose blocks. Validate IDs, placement and unique anchors. Keep existing markers and `#experiment` links working. Give each additional section its own anchor, state, reset, loading space and error recovery.
- [x] Pilot frame timing in Basic animation concepts and add ship thrust after the existing velocity lab. Check that either lab can be changed, replayed and reset without disturbing the other or moving the text below it. Review these examples before rolling out more.
- [x] Generate a coverage report from the published catalog and rendered sections. Track uncovered lessons explicitly during rollout. Reject new gaps and remove the temporary exceptions as each path is completed.

[Review the 22A pilots and coverage report](learn/phase-22.md#22a-review). The preview now has 13 experiments across 12 articles, with 85 articles awaiting a first lab. Desktop and mobile Chromium checks covered independent playback, reset, delayed and failed imports, local retry and reading position.

Pause for review before 22B.

#### 22B — Animation and physics first

- [x] Cover Motion in TypeScript (7 articles) and Simulation (7). Reuse time controls, direct manipulation, trails, vector overlays and baseline comparisons where they help readers predict motion.
- [x] Cover Graphics (5), Spatial simulation (6) and Advanced graphics (4). Use SVG or Canvas for clear diagrams, PixiJS for dense moving scenes and Three.js for depth and camera work where it improves the explanation.
- [x] Review all 29 follow-up ideas, starting with the eight priorities in the checklist. Include multiple sections where they teach distinct concepts. Keep the primary interaction easy to find and the article concise.

[Review the 22B experiments and follow-up decisions](learn/phase-22.md#22b-review). All 29 Animation and physics articles now have experiments. Ten have two sections. All eight priority follow-ups are built. The coverage check reports 49 experiments across 39 of 97 articles, leaving six Machine learning and 52 Software engineering articles for 22C.

Pause for review before 22C.

#### 22C — Machine learning and software engineering

- [x] Review the eight existing neural network labs. Add the three Python and three deep learning labs. Compare outcomes on the same samples.
- [x] Cover React and React Native (18 new labs), Node.js and Python (17 new, one existing), then AI Engineering and LangChain (17 new, one existing). Use the article’s own example to make state, timing and trade-offs visible.
- [x] Review each completed path on desktop and phone. Check that a reader can discover the challenge, change the outcome, explain it and repeat it without a walkthrough.

[Review the 22C experiments](learn/phase-22.md#22c-review). Six new Machine learning labs and 52 new Software engineering labs bring Learn to **107 experiments across all 97 articles**. The catalog check found zero uncovered articles.

Pause for review before 22D.

#### 22D — Enforce complete coverage before review

- [x] Require a registered, rendered interactive section for every published article, including future additions. Test a meaningful input, observable result and reset for each lab. Check every anchor and confirm that stacked labs preserve independent state on scroll and re-entry.
- [x] Verify keyboard, touch, both themes, reduced motion and offscreen playback suspension. Server-render the opening state or reserve matching space, load heavier renderers near the viewport and test slow loads and failures for reading-position shifts. Keep article text readable without JavaScript.
- [x] Confirm zero uncovered articles and record actual section totals by subject. Run the Learn suite and production build. Pause for review before Phase 23.

[Review the 22D results](learn/phase-22.md#22d-review). All 97 articles have working labs. The 107 anchors include 39 Animation and physics experiments, 14 Machine learning experiments and 54 Software engineering experiments. The production build and 214 unit tests passed. The Learn suite passed 127 checks with five project-specific skips in desktop and emulated mobile Chromium.

Pause for review before Phase 23.

### Phase 23 — Review publication readiness

- [x] Check the replacement curriculum against the chapter mapping, including explanations, examples, exercises, prerequisite links, order and URLs. Document substantive omissions. Follow each handoff from prose to experiment and onward to the next lesson.
- [x] Review cold and cached loads on desktop and mobile, both themes, keyboard, touch, zoom and reduced motion. Check recordings and layout-shift entries for movement from fonts, hero rotation, lazy scenes, controls and footer effects. Require stable reading position even on slow connections. Run the Learn suite and production build.
- [x] Keep preview discovery restrictions through review. At launch, remove preview `noindex`, add homepage and sitemap entries, update discovery tests and verify published URLs and hidden drafts.

[Read the publication review](learn/phase-23.md). All 97 articles include experiments. The 118 public Learn URLs match the directory, sitemap and `/llms.txt`. The homepage now links to Learn alongside Working together and AI Guidance. The project assistant can cite selected experiments when they help with a visitor’s decision.

The local production build passed review. Deployment and verification of live crawler access are separate release steps.

#### Additional experiment review

- [x] [Review the other 68 articles](learn/phase-23.md#second-experiments). Add a second section when it introduces a distinct decision or prediction. Keep the existing first anchor stable. Verify independent controls and resets. The library now has 127 experiments across 97 articles.
- [x] Keep the Learn introduction on the homepage and remove Learn from the site header. Share the article experiment grid and theme colors with the carousel.

### Phase 24 — Add Resources to Learn

- [x] Add Resources to the subject directory with its own icon. Keep it out of the carousel. Use the existing subject header and breadcrumb at `/learn/resources`.
- [x] Present [Database School](https://databaseschool.com/), [Three.js Journey](https://threejs-journey.com/) and [AI Hero](https://www.aihero.dev/) in three stacked sections. Explain what each teaches and give a concrete reason to visit.
- [x] Adapt homepage sections 05 and 06 with alternating text and Blender models, transparent fallback posters and a direct external link for each resource. Keep text first on phones.
- [x] Include the page in discovery and check navigation, mobile and desktop layouts, both themes, reduced motion, fallback links and the production build.

### Phase 25 — Robotics, from electronics to drone flight

[Lesson map, experiments and sources](learn/phase-25.md). Robotics has 30 condensed articles across six paths, including nine on drones. Each article has a first experiment and eight have a distinct second experiment.

- [x] **25A — Prove the approach.** [Review the rover and hover prototypes](learn/phase-25.md#25a-review). Add Robotics before Resources and give it a hover challenge in the Learn carousel. Use the shared subject overview, learning paths, article template and lesson menus. Check both labs on desktop and phone.
- [x] **25B — Electronics essentials.** [Review six articles and eight experiments](learn/phase-25.md#25b-review), from closing a circuit to reading a sensor. Compare divider loading and capacitor response in separate labs.
- [x] **25C — Motors and feedback.** [Review five articles and seven experiments](learn/phase-25.md#25c-review). Turn a command into measured wheel speed and diagnose lag, overshoot and saturation.
- [x] **25D — Mobile robots.** [Review five articles and six experiments](learn/phase-25.md#25d-review). Drive a two-wheel rover, estimate its pose and distinguish calibration error from slip.
- [x] **25E — Perception and navigation.** [Review five articles and six experiments](learn/phase-25.md#25e-review). Build a map, close a loop, plan and follow a route.
- [x] **25F — Quadcopter flight.** [Review five articles and six experiments](learn/phase-25.md#25f-review). Explore lift, attitude, rotor forces, feedback and state estimation.
- [x] **25G — Drone missions.** [Review four articles and five experiments](learn/phase-25.md#25g-review). Fly a simulated inspection route, review the evidence and decide when to return.
- [x] **25H — Integration and publication review.** [Review the release checks](learn/phase-25.md#25h--ready-for-publication). All 37 Robotics URLs are discoverable in the production build. Verified 30 articles, 38 experiments, navigation, accessibility and project assistant references.

Teach one mechanism at a time with a small number of controls, measured feedback and a repeatable challenge. Keep the visual quality of Robotics Lab while leaving complete missions and system configuration to the portfolio project. Link to it selectively when a full simulation helps the reader take the next step.

Pause after each slice for review. The two prototypes count toward the lesson map.

## Ongoing maintenance

- Use learner feedback and engineering experience to choose new lessons and clarify existing explanations or experiments.
- Keep references and code examples current.
- Maintain the published library as a free learning resource.
