# Learn Platform — Implementation Plan

## Project vision

Build a free, visual and practical learning library for the `/learn` section of Quantum Digital.

The platform should help people understand important concepts through visual explanations, experiments and practical examples. It is not intended to be a blog, a general programming-fundamentals course, or a replacement for platforms such as Brilliant.

The content will grow alongside the author's own learning and engineering experience. Working drafts live in this repository so they can be reviewed and developed alongside the learning platform.

## Educational principles

- [ ] Make learning as visual as reasonably possible: use diagrams, animations, interactive models and clear visual explanations.
- [ ] Encourage experimentation: let learners change inputs, parameters or code and observe the results.
- [ ] Prioritize understanding over memorization. Explain how and why things work, including trade-offs and practical implications.
- [ ] Connect theory to practical engineering and real applications.
- [ ] Introduce prerequisites briefly when needed, but do not recreate broad beginner courses in mathematics, programming languages or algorithms.
- [ ] Avoid artificial gamification. Curiosity, experimentation and understanding should drive the experience.
- [ ] Keep individual concepts and lessons independently accessible and linkable.
- [ ] Cite useful books, documentation, research and external learning resources. Distinguish original explanations from referenced material.

## Content scope

### 1. Computer science and applied concepts

Focus on deeper concepts and mental models that are valuable to understand, rather than teaching general fundamentals from scratch.

#### Machine learning and AI

See the [machine-learning path](learn/machine-learning/README.md) for the first sequence and experiment ideas.

- [ ] Machine learning foundations and core concepts.
- [ ] Neural networks and perceptrons.
- [ ] Activation functions, weights and biases.
- [ ] Forward propagation.
- [ ] Loss functions and optimization.
- [ ] Gradient descent and learning rates.
- [ ] Backpropagation.
- [ ] Training, evaluation and overfitting.
- [ ] Deep learning concepts.
- [ ] Large language model concepts and internals.
- [ ] Practical AI application concepts, including RAG, embeddings and tool calling.

Primary inspiration and reference:

- Michael Nielsen, _Neural Networks and Deep Learning_ (book inspiration).

#### Animation, physics and computer graphics

- [ ] Explore programming concepts through motion and physical behaviour.
- [ ] Velocity and acceleration.
- [ ] Forces, friction and mass.
- [ ] Springs and easing.
- [ ] Particle systems.
- [ ] Collision detection and response.
- [ ] Other useful simulation and graphics concepts as the material develops.

Primary inspiration and references:

- Keith Peters, _Foundation ActionScript 3.0 Animation: Making Things Move!_
- Keith Peters, _AdvancED ActionScript 3.0 Animation (Friends of Ed Adobe Learning Library)_

Use these books as inspiration for original explanations, TypeScript examples and interactive experiments. Start with one moving object and build toward springs, collisions and particle systems. The first motion lab can let readers change acceleration, step the simulation, and compare the object's position and velocity over time. Use [PixiJS](https://pixijs.com/8.x/guides/components/application) where a continuously rendered 2D scene helps explain the behavior, with [PixiJS React](https://react.pixijs.io/getting-started/) as the first option for composing the scene in React.

### 2. Software engineering and applied development

These sections should focus on practical engineering knowledge, deeper concepts, architecture, ecosystem details and lessons from real development experience. They should not become introductory syntax courses.

- [ ] React.
- [ ] React Native.
- [ ] Node.js.
- [ ] Bun.
- [ ] Python, particularly for AI engineering.
- [ ] FastAPI.
- [ ] LangChain.
- [ ] Rust and migration/interoperability topics as a possible future section.

The [software engineering path](learn/software-engineering/README.md) starts with architecture and code structure, then applies the same ideas to interfaces, web services and AI workflows. Use the drafts as the starting point for publishable lessons and hands-on exercises.

### 3. External learning resources

Include these as useful external learning destinations. These are resource pages, not subjects the platform needs to teach in depth.

- [ ] **Databases** — provide a short introduction and link to Database School: https://databaseschool.com/
- [ ] **Three.js** — provide a short introduction and link to Three.js Journey: https://threejs-journey.com/

Do not recreate their courses or compete with their specialized teaching. Make it clear that these are external resources.

## Learning experience and content format

- [ ] Organize content into subjects, sections, topics and individual lessons rather than chronological blog posts.
- [ ] Give each lesson a clear learning objective and a concise explanation of the concept.
- [ ] Prefer an interactive visualization when it materially improves understanding.
- [ ] Use diagrams, animations, charts and code examples where appropriate.
- [ ] Include practical experiments with adjustable parameters or inputs where possible.
- [ ] Explain what learners should observe and why the result matters.
- [ ] Include practical code examples when they help connect a concept to implementation.
- [ ] Link related lessons and prerequisite concepts.
- [ ] Include references and further reading for each relevant topic.
- [ ] Allow the library to grow incrementally; publish useful sections without waiting for an entire subject to be complete.

## Visualization approach

Use the visualization technology that best fits each learning experience. Avoid forcing every lesson into one charting library.

- [ ] Use **D3.js** for custom, data-driven and interactive visualizations such as neural networks, force-directed graphs, simulations and complex diagrams: https://d3js.org/
- [ ] Use **TanStack Charts** for structured charts such as training metrics, statistical plots, comparisons and time series: https://tanstack.com/charts/latest
- [ ] Use React and SVG directly for simpler diagrams and interactive components when that is the clearest solution.
- [ ] Build reusable visualization components that can be embedded in multiple lessons.
- [ ] Keep visualization logic separate from lesson content.
- [ ] Make visualizations responsive and usable on different screen sizes.
- [ ] Provide labels, explanations and accessible alternatives so that meaning is not conveyed by visuals alone.

## Technical direction

During development, open `/learn` directly for testing. Keep it out of homepage links, site navigation and the sitemap, with `noindex` on the preview. Add public discovery when the learning section is ready to launch.

Build inside the existing TanStack Start app. The [Learn architecture](learn/architecture.md) describes how routes compose the feature and where its content, rendering and experiments belong.

- [ ] Build the learning section into the existing Quantum Digital website at `/learn`.
- [ ] Reuse the existing React, TanStack Start, Tailwind and shadcn/ui foundations where appropriate.
- [ ] Keep educational content in Markdown files with structured metadata and fenced code examples.
- [ ] Group learning behavior under `src/modules/learn/`. Keep its catalog, lesson rendering and experiments behind a small public interface.
- [ ] Define a lightweight content convention for titles, subjects, topics, difficulty, status, references and lesson type.
- [ ] Make lessons addressable by stable URLs.
- [ ] Keep working lesson drafts and publishable lesson content versioned in this repository.
- [ ] Use Git as the initial content-management workflow.
- [ ] Avoid adding a database, authentication, learner accounts, progress tracking or a complex CMS until a real requirement emerges.

## Implementation phases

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

### Phase 6 — Add external learning-resource pages

- [ ] Add a Database learning-resource page linking to https://databaseschool.com/
- [ ] Add a Three.js learning-resource page linking to https://threejs-journey.com/
- [ ] Explain briefly what each resource covers and why it is recommended.
- [ ] Clearly identify the destinations as external learning resources rather than original Quantum Digital courses.

### Phase 7 — Improve and expand incrementally

- [ ] Collect feedback from learners.
- [ ] Improve lessons where experiments or explanations are unclear.
- [ ] Add more visualizations where they provide meaningful educational value.
- [ ] Expand topics based on genuine learning needs and engineering experience.
- [ ] Keep references and technical examples up to date.
- [ ] Maintain the platform as a free, openly accessible learning resource.

## First milestone

The first milestone is not a complete educational platform or a complete machine-learning course.

It is a working `/learn` experience with a clear content model and one thoughtfully developed machine-learning learning path. It should demonstrate the intended approach: visual explanations, practical experiments and a focus on understanding.

Once that foundation works, expand the library using the repository’s lesson drafts and new knowledge developed along the way.
