# Phase 22 — Interactive sections for every Learn article

A reader should be able to test the central idea of any lesson without leaving the article, installing a tool or running a code sample. Keep each article short enough to revisit during real work. Let the experiment carry part of the explanation.

## Starting coverage

| Subject | Published articles | Existing labs | Missing a first lab | Second ideas |
| --- | ---: | ---: | ---: | ---: |
| Animation and physics | 29 | 1 | 28 | 29 |
| Machine learning | 14 | 8 | 6 | 0 |
| Software engineering | 54 | 2 | 52 | 0 |
| **Total** | **97** | **11** | **86** | **29** |

Counts come from the published catalog, registered experiments and inline Markdown markers at the start of Phase 22. The [Phase 18 inventory](phase-18.md#lesson-inventory) records early ideas. Use the article examples and this checklist for implementation. A carousel, footer link, scroll reveal, static diagram, code listing or passive playback cannot satisfy coverage.

## 22A review

The pilot brings coverage to **12 of 97 articles** with **13 experiments**. Animation and physics has three experiments across two articles. The remaining 85 articles comprise 27 in Animation and physics, six in Machine learning and 52 in Software engineering.

- [Frame timing](/learn/animation-and-physics/motion-basic-animation-concepts#experiment) — Set 60 fps and scrub to three seconds. Both dots travel 360 px. Drop frames for 400 ms and replay. The elapsed-time dot catches up, while the fixed-step dot loses 24 updates and finishes 48 px behind.
- [Launch](/learn/animation-and-physics/position-velocity-and-time#experiment) and [ship thrust](/learn/animation-and-physics/position-velocity-and-time#experiment-ship-thrust) — Save a launch path, then run the ship with its default upward burn. The horizontal velocity stays at 60 px/s while the vertical component reaches −90 px/s. Reset the ship and check the saved path.

Run `pnpm build` and then `pnpm exec playwright test e2e/learn.spec.ts --project=desktop-chromium -g "published catalog experiment coverage"` against the current preview. The check walks the published directory, validates the rendered sections and anchors, prints totals and attaches a per-article JSON report. Any uncovered published article fails the check. See [placing experiments](architecture.md#placing-experiments).

## 22B review

All **29 Animation and physics articles** have a primary experiment. Ten have a second section. The 39 physics labs bring Learn to 49 sections in 39 articles. Six Machine learning and 52 Software engineering articles remain uncovered.

| Path | Articles | Sections | Try it |
| --- | ---: | ---: | --- |
| Motion in TypeScript | 7 | 10 | [Flick a ball](/learn/animation-and-physics/motion-dragging-and-throwing#experiment), pause just before release and compare the two sampling windows. |
| Simulation | 7 | 8 | [Flip the elbow](/learn/animation-and-physics/motion-inverse-kinematics#experiment) and move the target outside the dashed circle. |
| Graphics | 5 | 7 | [Rotate the light](/learn/animation-and-physics/motion-culling-and-lighting#experiment-motion-light) until the diffuse contribution reaches zero. |
| Spatial simulation | 6 | 8 | [Compare rope stretch](/learn/animation-and-physics/advanced-numerical-integration#experiment-motion-rope) at the same time with one and sixteen solver passes. |
| Advanced graphics | 4 | 6 | [Move the mesh vertex](/learn/animation-and-physics/advanced-drawing-paths-and-meshes#experiment-motion-texture) with fixed UV coordinates. |

The checklist records all 29 follow-up decisions. All eight priority follow-ups are interactive. Ten questions have their own section and nine share the original scene. The remaining ten are optional. The wave comparison already appears in Trigonometry. Input handling, pixel sampling, depth bounce and inverse transforms remain exercises in the article text or code. Spring chains, many-body tests, node gardens, spatial grids and flocking would each introduce a new simulation beyond the central question.

## 22C review

All **97 articles** have an interactive section. The catalog check found 39 experiments in Animation and physics, 14 in Machine learning and 54 in Software engineering. The last temporary exceptions were cleared in 22C.

The eight existing neural network labs retain their worked examples. The six new Machine learning labs use small fixed datasets, synthetic glyphs and seeded weights so that changing one input leaves the other conditions intact. The 52 new Software engineering labs use local data. Requests, device events, provider calls and writes are simulated. Reset restores the opening state.

| Path | New labs | Try it |
| --- | ---: | --- |
| Neural networks with Python | 3 | [Check a gradient](/learn/machine-learning/digit-classifier-backpropagation#experiment). Shrink the step and watch the numerical estimate approach the analytic value. |
| Deep learning | 3 | [Slide a filter](/learn/machine-learning/convolutional-networks#experiment). Move inside the highlighted pooling block and compare the selected activation with its maximum. |
| React | 9 | [Reverse the rows](/learn/software-engineering/react-components-and-state#experiment). Switch to index keys and see where the draft lands. |
| React Native | 9 | [Recycle a row](/learn/software-engineering/react-native-virtualized-list-state#experiment). Move past row 6 and back. Switch to By ID to recover its draft. |
| Node.js and Hono | 8 | [Resize the pool](/learn/software-engineering/node-workers-and-processes#experiment). Compare six equal jobs on two and three workers. |
| Python and FastAPI | 9 | [Fail startup](/learn/software-engineering/python-dependencies-and-lifespan#experiment). Compare cleanup after the client fails and after both resources open. |
| AI Engineering | 8 | [Set a deadline](/learn/software-engineering/ai-reliability#experiment). Compare the time spent waiting between attempts with the time left for the last call. |
| LangChain and LangGraph | 9 | [Resume an interrupted graph](/learn/software-engineering/langchain-durable-approvals#experiment). Approve twice and count the writes. |

The production preview was checked in Chromium at 320 and 1280 pixels. The Learn browser tests exercise inputs, visible changes and reset on desktop and emulated mobile. The narrow viewport check also compares figure heights and overflow after changing controls. Physical device review remains open.

## 22D review

| Subject | Published articles | Experiments | Articles with two labs | Uncovered |
| --- | ---: | ---: | ---: | ---: |
| Animation and physics | 29 | 39 | 10 | 0 |
| Machine learning | 14 | 14 | 0 | 0 |
| Software engineering | 54 | 54 | 0 | 0 |
| **Total** | **97** | **107** | **10** | **0** |

The catalog rejects published lessons with missing, empty or unknown experiment IDs. Drafts can still be written before their lab is ready. The browser check has no exception list. It follows all 107 experiment links and checks the target, figure and controls. The path tests change inputs and verify results and resets. All ten pairs retain independent settings after leaving the viewport and returning.

- [Projection](/learn/animation-and-physics/motion-3d-basics#experiment) ships its opening SVG with the article. Direct loads defer the Three.js projection module until the figure approaches the viewport. In-app navigation prepares the figures before showing the destination.
- [Convolution](/learn/machine-learning/convolutional-networks#experiment) exercises touch input and reset in both themes. Keyboard checks cover the path controls. Reduced motion keeps the figures available. Playback suspends when offscreen or when the tab is hidden.
- Delayed and failed imports cover the perceptron, velocity, ship, frame timing, convolution, worker pool and projection examples. The tests compare the following paragraph’s position and exercise local retry beside a working lab. With scripting disabled, the checks cover article text in each subject.

Run `pnpm build` and `pnpm exec playwright test e2e/learn.spec.ts --workers=3` against the current production preview. The desktop coverage test attaches `learn-coverage.json`. Mobile checks use Chromium device emulation. Physical device review and public discovery remain pending.

## How to use the checklist

- Each unchecked article needs its first working section. A checked article already has an embedded lab. Retest those labs against the same criteria. Check new rows only after the interaction works in the article.
- Put the challenge beside the paragraph that introduces it. Start with one prediction, show an inviting first move and make the consequence visible immediately. Label units, expose the changed value and offer reset. Replace redundant explanation when the figure can show it more clearly.
- For physics, the last column is a separate teaching opportunity. Prioritize the **bold** follow-ups in the first pass. Add a second section when a later paragraph asks a different question. Use another mode in the same scene when the question shares its setup. Skip an extra if it adds length without new insight.
- For software, use small live examples or deterministic local traces. Label simulated timing, model output and device events. Use synthetic data, with no external accounts, hardware permissions or paid API calls. For ML, keep seeds and inputs fixed across comparisons and label any precomputed results.

## Animation and physics

### Motion in TypeScript

| Article | Primary interaction | Follow-up |
| --- | --- | --- |
| [x] [Basic animation concepts](../../src/content/learn/animation-and-physics/motion-basic-animation-concepts.md) | Drop frames during a race and compare distance per tick with distance per second. | Deferred · Scrub the wave and change frequency while holding amplitude fixed. |
| [x] [PixiJS and TypeScript for animation](../../src/content/learn/animation-and-physics/motion-pixijs-and-typescript.md) | Move a parent container and inspect the child’s local and world coordinates. | Deferred · Switch between pointer and keyboard input and trace what changes on the next tick. |
| [x] [Trigonometry for animation](../../src/content/learn/animation-and-physics/motion-trigonometry.md) | Drag a target around the origin and watch the heading cross quadrants. | Second lab · Stretch the orbit into an ellipse and compare the two component waves. |
| [x] [Rendering techniques](../../src/content/learn/animation-and-physics/motion-rendering-techniques.md) | Drag curve handles and gradient stops to match a target stroke. | Deferred · Zoom into the generated bitmap and sample individual color channels. |
| [x] [Velocity and acceleration](../../src/content/learn/animation-and-physics/position-velocity-and-time.md) | Save a launch, change one velocity component and replay the paths together. | Second lab · **Rotate a ship and pulse thrust. Compare heading, velocity and acceleration arrows.** |
| [x] [Boundaries and friction](../../src/content/learn/animation-and-physics/motion-boundaries-and-friction.md) | Switch between bounce, wrap and clamp during the same launch. | Second lab · Race friction against proportional drag and measure stopping distance. |
| [x] [Dragging and throwing](../../src/content/learn/animation-and-physics/motion-dragging-and-throwing.md) | Fling a ball from an off-center grip and watch the release vector. | Same lab · Replay the same pointer samples with two velocity estimation windows. |

### Simulation

| Article | Primary interaction | Follow-up |
| --- | --- | --- |
| [x] [Easing and springing](../../src/content/learn/animation-and-physics/motion-easing-and-springing.md) | Drag a target and compare easing with a damped spring’s overshoot. | Deferred · Pull one end of a spring chain and trace the delay to the last link. |
| [x] [Collision detection](../../src/content/learn/animation-and-physics/motion-collision-detection.md) | Move circles until their boxes overlap but the circles still miss. | Deferred · Add bodies and inspect which pairs pass the distance test. |
| [x] [Coordinate rotation and angled bounces](../../src/content/learn/animation-and-physics/motion-coordinate-rotation.md) | Rotate a ramp under a point and compare world and local coordinates. | Same lab · Drop a ball near the finite ramp’s edge and step through contact. |
| [x] [Billiard ball physics](../../src/content/learn/animation-and-physics/motion-billiard-ball-physics.md) | Aim a glancing hit and split the velocities into normal and tangent components. | Same lab · **Change mass and restitution and compare momentum and energy before and after impact.** |
| [x] [Particle attraction and gravity](../../src/content/learn/animation-and-physics/motion-particle-attraction.md) | Adjust initial speed and compare an orbit with an escaping trajectory. | Deferred · Change the connection radius in a node garden and inspect the active pairs. |
| [x] [Forward kinematics and walk cycles](../../src/content/learn/animation-and-physics/motion-forward-kinematics.md) | Rotate either joint and trace the endpoint of a linked arm. | Second lab · Offset the phases of two legs and compare foot trails through one stride. |
| [x] [Inverse kinematics](../../src/content/learn/animation-and-physics/motion-inverse-kinematics.md) | Drag a target across the reach boundary and inspect the remaining error. | Same lab · **Flip elbow direction and compare two solutions for one target.** |

### Graphics

| Article | Primary interaction | Follow-up |
| --- | --- | --- |
| [x] [3D basics](../../src/content/learn/animation-and-physics/motion-3d-basics.md) | Slide a sphere in depth and measure its projected radius. | Deferred · Step a ball through a depth bounce with linked top and front views. |
| [x] [3D lines and fills](../../src/content/learn/animation-and-physics/motion-3d-lines-and-fills.md) | Rotate a cube and select an edge to highlight its two vertices. | Same lab · Scrub through a turn with fixed and depth-sorted face order. |
| [x] [Backface culling and 3D lighting](../../src/content/learn/animation-and-physics/motion-culling-and-lighting.md) | Reverse a face’s winding and watch its normal and visibility change. | Second lab · **Move a light around the frozen cube and compare dot products with brightness.** |
| [x] [Matrix math](../../src/content/learn/animation-and-physics/motion-matrix-math.md) | Reorder rotation and scale on a grid with a draggable pivot. | Deferred · Pick a transformed point and invert the matrix to recover its starting coordinates. |
| [x] [Tips and tricks](../../src/content/learn/animation-and-physics/motion-tips-and-tricks.md) | Compare seeded random distributions by adding samples to a histogram. | Second lab · Inject a slow frame and step through the fixed-step accumulator. |

### Spatial simulation

| Article | Primary interaction | Follow-up |
| --- | --- | --- |
| [x] [Advanced collision detection](../../src/content/learn/animation-and-physics/advanced-collision-detection.md) | Drag irregular silhouettes through a false positive in the bounding boxes. | Deferred · Resize spatial grid cells and compare candidate pairs with exact hits. |
| [x] [Steering behaviors](../../src/content/learn/animation-and-physics/advanced-steering-behaviors.md) | Move a goal and vary the steering limit to trace the turning radius. | Deferred · Balance separation and alignment in a small flock moving around an obstacle. |
| [x] [Isometric projection](../../src/content/learn/animation-and-physics/advanced-isometric-projection.md) | Pick a projected tile and inspect the inverse map coordinates. | Same lab · Stack blocks and walk behind them to test depth order. |
| [x] [Pathfinding](../../src/content/learn/animation-and-physics/advanced-pathfinding.md) | Paint walls and terrain costs, then step through the A* frontier. | Same lab · **Toggle diagonal corner cutting and compare route validity and cost.** |
| [x] [Camera and microphone input](../../src/content/learn/animation-and-physics/advanced-camera-and-microphone.md) | Scrub a generated waveform and tune the meter’s decay. | Second lab · Pick a color in synthetic video and vary tolerance to track its centroid. |
| [x] [Numerical integration](../../src/content/learn/animation-and-physics/advanced-numerical-integration.md) | Race integrators for the same simulated time and compare drift as the step grows. | Second lab · **Pin and drag a Verlet rope and measure stretch after each constraint pass.** |

### Advanced graphics

| Article | Primary interaction | Follow-up |
| --- | --- | --- |
| [x] [3D transforms and perspective](../../src/content/learn/animation-and-physics/advanced-3d-transforms-and-perspective.md) | Orbit a cube and adjust focal length to compare projected edges. | Same lab · Pick a face where two overlap and inspect the depth comparison. |
| [x] [Drawing paths and textured meshes](../../src/content/learn/animation-and-physics/advanced-drawing-paths-and-meshes.md) | Drag path control points while inspecting the corresponding commands. | Second lab · **Move a textured triangle’s vertices and inspect interpolated UV coordinates.** |
| [x] [Fragment shaders and filters](../../src/content/learn/animation-and-physics/advanced-fragment-shaders-and-filters.md) | Edit a small convolution kernel and inspect the neighboring pixel contributions. | Second lab · **Move a twirl center and vary its radius on a generated texture.** |
| [x] [Tweens and timelines](../../src/content/learn/animation-and-physics/advanced-tweens-and-timelines.md) | Scrub two easing curves and compare position and instantaneous speed. | Same lab · Drag track starts to overlap a sequence and replay it in reverse. |

## Machine learning

### Neural networks

| Article | Primary interaction |
| --- | --- |
| [x] [How a perceptron makes a decision](../../src/content/learn/machine-learning/perceptron.md) | Slide the threshold past the sample score and watch the class flip. |
| [x] [What an activation changes](../../src/content/learn/machine-learning/activation-functions.md) | Drag across zero and compare step, ReLU and sigmoid outputs. |
| [x] [Follow a prediction through a network](../../src/content/learn/machine-learning/forward-propagation.md) | Change one input and follow the values through the hidden and output layers. |
| [x] [How wrong was that prediction?](../../src/content/learn/machine-learning/loss-functions.md) | Move the prediction across the target and compare residual and squared loss. |
| [x] [Take a gradient descent step](../../src/content/learn/machine-learning/gradient-descent.md) | Choose a starting weight and learning rate and step toward the minimum. |
| [x] [Follow the gradient backward](../../src/content/learn/machine-learning/backpropagation.md) | Step backward through the network and inspect each gradient contribution. |
| [x] [Check whether learning generalizes](../../src/content/learn/machine-learning/generalization.md) | Scrub matching epochs of two runs and compare their validation curves. |
| [x] [Train and test a small neural network](../../src/content/learn/machine-learning/train-a-small-network.md) | Choose a checkpoint before revealing the test result and inspect errors. |

### Neural networks with Python

| Article | Primary interaction |
| --- | --- |
| [x] [Recognizing handwritten digits](../../src/content/learn/machine-learning/recognizing-handwritten-digits.md) | Mask strokes on a digit and inspect the ten scores from a small fixed model. |
| [x] [Backpropagation](../../src/content/learn/machine-learning/digit-classifier-backpropagation.md) | Select a weight and vary the finite difference step to check the analytic gradient. |
| [x] [Improving how networks learn](../../src/content/learn/machine-learning/improving-learning.md) | Compare L2 penalties on identical training splits and inspect the validation gap. |

### Deep learning

| Article | Primary interaction |
| --- | --- |
| [x] [Universal approximation](../../src/content/learn/machine-learning/universal-approximation.md) | Add pairs of sigmoid steps and drag their edges to reduce approximation error. |
| [x] [Why deep networks are hard to train](../../src/content/learn/machine-learning/training-deep-networks.md) | Change depth and initialization and compare layer gradient magnitudes on a log scale. |
| [x] [Convolutional networks and modern deep learning](../../src/content/learn/machine-learning/convolutional-networks.md) | Slide a kernel over a digit and follow one activation into a pooling window. |

## Software engineering

### React

| Article | Primary interaction |
| --- | --- |
| [x] [Components, rendering, and identity](../../src/content/learn/software-engineering/react-components-and-state.md) | Change a component key and inspect which local state survives reconciliation. |
| [x] [State, reducers, and shared data](../../src/content/learn/software-engineering/react-state-and-reducers.md) | Queue updates and step through the reducer’s successive state snapshots. |
| [x] [Forms and validation](../../src/content/learn/software-engineering/react-forms-and-validation.md) | Edit, blur and submit a field and inspect touched state and validation messages. |
| [x] [Effects, refs, and server state](../../src/content/learn/software-engineering/react-effects-and-server-state.md) | Reverse two network responses and toggle cleanup to expose stale results. |
| [x] [Scheduling, profiling, and virtualization](../../src/content/learn/software-engineering/react-rendering-performance.md) | Change row count and overscan and compare mounted rows with render counts. |
| [x] [Typed routing, SSR, and TanStack Start](../../src/content/learn/software-engineering/react-routing-and-ssr.md) | Change loader data between server render and hydration and locate the first mismatch. |
| [x] [Testing and project structure](../../src/content/learn/software-engineering/react-feature-boundaries.md) | Swap a feature dependency for a fake and rerun a focused behavior test. |
| [x] [GraphQL, WebSockets, and workers](../../src/content/learn/software-engineering/react-browser-integrations.md) | Remount a live feed and count duplicate subscriptions with and without cleanup. |
| [x] [Infinite scrolling, galleries, and timers](../../src/content/learn/software-engineering/react-browser-patterns.md) | Scroll a gallery across the loading threshold and trace repeated page requests. |

### React Native

| Article | Primary interaction |
| --- | --- |
| [x] [Expo, native components, and layout](../../src/content/learn/software-engineering/react-native-expo-and-native-layout.md) | Rotate a virtual phone and vary insets to see where content clips. |
| [x] [Navigation and deep links](../../src/content/learn/software-engineering/react-native-navigation-and-deep-links.md) | Open the same deep link from a cold start and an existing stack, then go back. |
| [x] [Forms and state](../../src/content/learn/software-engineering/react-native-forms-and-state.md) | Navigate away mid-edit and compare local state with a saved draft. |
| [x] [Queries, persistence, and offline behavior](../../src/content/learn/software-engineering/react-native-feature-boundaries.md) | Edit offline, reconnect and reconcile queued changes against cached results. |
| [x] [Lists, images, gestures, and animation](../../src/content/learn/software-engineering/react-native-virtualized-list-state.md) | Scroll an edited row out of the render window and track its state on remount. |
| [x] [Camera, media, location, and clipboard](../../src/content/learn/software-engineering/react-native-camera-and-device-apis.md) | Change camera permission and app focus and inspect when capture is available. |
| [x] [Notifications, real-time updates, and background tasks](../../src/content/learn/software-engineering/react-native-notifications-and-background.md) | Deliver a notification in different app states and follow the resulting events. |
| [x] [Testing, accessibility, and diagnostics](../../src/content/learn/software-engineering/react-native-testing-and-diagnostics.md) | Delay a simulated response and compare a timed assertion with a visible-state check. |
| [x] [Builds, updates, and web delivery](../../src/content/learn/software-engineering/react-native-builds-and-updates.md) | Select a runtime and update channel and see which builds can receive a release. |

### Node.js and Hono

| Article | Primary interaction |
| --- | --- |
| [x] [The runtime, modules, and configuration](../../src/content/learn/software-engineering/node-runtime-and-modules.md) | Queue a timer and a microtask and step through the execution order. |
| [x] [Async work, files, and streams](../../src/content/learn/software-engineering/node-streams-and-backpressure.md) | Change write and read rates and compare queue growth with backpressure disabled. |
| [x] [Build an HTTP API with Hono](../../src/content/learn/software-engineering/node-hono-api.md) | Reorder Hono middleware and trace the request and response through each layer. |
| [x] [Validation, authentication, and security](../../src/content/learn/software-engineering/node-service-security.md) | Switch caller identity and resource ownership and inspect the allow or deny decision. |
| [x] [Databases and caching](../../src/content/learn/software-engineering/node-databases-and-caching.md) | Delay invalidation during a write and identify stale cache reads on a timeline. |
| [x] [Workers, subprocesses, and scaling](../../src/content/learn/software-engineering/node-workers-and-processes.md) | Resize a worker pool during a burst and compare queue wait with execution time. |
| [x] [Server-Sent Events and WebSockets](../../src/content/learn/software-engineering/node-realtime.md) | Disconnect a subscriber and replay events from its last received identifier. |
| [x] [Reliability, diagnostics, and performance](../../src/content/learn/software-engineering/node-reliability-and-performance.md) | Inject a slow request into a latency distribution and compare median and tail values. |
| [x] [Tests, graceful shutdown, and deployment](../../src/content/learn/software-engineering/node-testing-and-deployment.md) | Send a shutdown signal during active requests and observe which finish before timeout. |

### Python and FastAPI

| Article | Primary interaction |
| --- | --- |
| [x] [Python, uv, and configuration](../../src/content/learn/software-engineering/python-python-and-uv.md) | Change a version constraint and inspect the affected nodes in a sample lock graph. |
| [x] [Async Python and concurrency](../../src/content/learn/software-engineering/python-async-and-concurrency.md) | Delay one coroutine and step through the runnable and suspended tasks. |
| [x] [Build and validate a FastAPI API](../../src/content/learn/software-engineering/fastapi-service-boundaries.md) | Edit a request body and trace validation errors to the failing field. |
| [x] [Dependencies, middleware, and lifespan](../../src/content/learn/software-engineering/python-dependencies-and-lifespan.md) | Fail a dependency during startup and inspect the order of resource cleanup. |
| [x] [Database transactions and caching](../../src/content/learn/software-engineering/python-database-and-caching.md) | Shrink the connection pool and trace waiting transactions through commit and rollback. |
| [x] [Authentication and service boundaries](../../src/content/learn/software-engineering/python-service-security.md) | Change the caller’s scopes and trace which dependency permits the request. |
| [x] [Files, Server-Sent Events, and WebSockets](../../src/content/learn/software-engineering/python-streaming-and-realtime.md) | Slow one subscriber and inspect its buffer alongside a healthy client. |
| [x] [Test applications and dependencies](../../src/content/learn/software-engineering/python-testing.md) | Run the same test twice with a dependency override and check what leaks without teardown. |
| [x] [Reliability, diagnostics, and deployment](../../src/content/learn/software-engineering/python-deployment.md) | Drain a worker under load and compare readiness with requests still in flight. |

### AI Engineering

| Article | Primary interaction |
| --- | --- |
| [x] [Model boundaries and structured output](../../src/content/learn/software-engineering/ai-model-boundaries.md) | Edit a sample model response and inspect the structured output validation result. |
| [x] [Model selection, routing, and adaptation](../../src/content/learn/software-engineering/ai-system-design.md) | Move a routing threshold and compare latency and accuracy across a fixed request set. |
| [x] [Indexing and hybrid retrieval](../../src/content/learn/software-engineering/ai-hybrid-retrieval.md) | Change retrieval depth and inspect which evidence explains the expired cursor. |
| [x] [Evidence, token budgets, and citations](../../src/content/learn/software-engineering/ai-grounded-answers.md) | Trim the context budget and highlight which claims lose citation support. |
| [x] [Tool authority and durable writes](../../src/content/learn/software-engineering/ai-workflows.md) | Grant or reject a proposed action and trace the durable write on retry. |
| [x] [Concurrency, deadlines, and retries](../../src/content/learn/software-engineering/ai-reliability.md) | Delay a dependency and step through retry attempts against a shared deadline. |
| [x] [Caching, streaming, and degraded modes](../../src/content/learn/software-engineering/ai-delivery.md) | Simulate a cache miss and an unavailable provider and compare fallback response timelines. |
| [x] [Evaluation and regression tests](../../src/content/learn/software-engineering/ai-evaluation.md) | Change an evaluation threshold and inspect the examples that become regressions. |
| [x] [Observability, privacy, and rollout](../../src/content/learn/software-engineering/ai-operations.md) | Raise canary traffic and inspect error rates and redacted trace fields before rollback. |

### LangChain and LangGraph

| Article | Primary interaction |
| --- | --- |
| [x] [The ecosystem, chat models, and messages](../../src/content/learn/software-engineering/langchain-models-and-messages.md) | Insert a tool response and inspect message roles and corresponding call IDs. |
| [x] [Runnables and structured output](../../src/content/learn/software-engineering/langchain-runnables-and-output.md) | Break a field in a fixture and trace where the runnable pipeline rejects it. |
| [x] [Tools, agents, and context](../../src/content/learn/software-engineering/langchain-tools-and-agents.md) | Change tool arguments and step through validation, execution and the returned observation. |
| [x] [Graph state, checkpoints, and memory](../../src/content/learn/software-engineering/langchain-state-and-memory.md) | Switch thread IDs and inspect which checkpoint and messages are restored. |
| [x] [Durable approvals](../../src/content/learn/software-engineering/langchain-durable-approvals.md) | Interrupt a graph before a write, resume twice and count committed actions. |
| [x] [Retrieval and grounded generation](../../src/content/learn/software-engineering/langchain-retrieval-and-rag.md) | Choose a query and compare retrieved passages with the citations in a sample answer. |
| [x] [Streaming an agent through FastAPI](../../src/content/learn/software-engineering/langchain-streaming-and-serving.md) | Delay a graph node and watch which events reach a FastAPI stream before cancellation. |
| [x] [Tests and evaluation](../../src/content/learn/software-engineering/langchain-tests-and-evaluation.md) | Change an expected tool call in a fixture and inspect the failing assertion. |
| [x] [Observability and deployment](../../src/content/learn/software-engineering/langchain-observability-and-deployment.md) | Inject latency into a nested span and locate the bottleneck in a deployment trace. |
