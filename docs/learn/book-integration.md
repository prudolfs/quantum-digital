# Learn book integration map

Phase 12 inventories 89 chapters across nine books in `../interview-prep/books`. The original `neural-networks-and-deep-learning` book is outside the import. The Python edition is included.

Each row maps a complete chapter, including all of its sections and examples, to one lesson. Book parts become sections within the named Learn paths. Use the chapter order within each part and keep each chapter's heading order within its lesson. When a chapter needs multiple lesson pages, record the section split here and keep the mapped slug as its entry point. Lesson URLs use `/learn/<subject>/<slug>`, independent of browse path.

## Source coverage review

The Phase 20 comparison covered the 89 mapped chapter files and the setup sections of all nine project READMEs. The lesson bodies already included the explanations, examples, exercises and public links. Learn supplies its own titles, navigation and named prerequisite links. The six adapted Python neural network lessons retain their public attribution. The printed page columns below record where each animation chapter begins.

## Existing lesson URLs

Use the lesson slugs below when updating the catalog and internal links. Retired development URLs return 404. The Architecture and code structure and Rust migration lessons were retired when the software engineering rollout finished in Phase 15.

As each Software engineering or Animation and physics path is replaced, update the subject catalog, internal links and lab registrations together. Keep all existing Machine learning lesson URLs and labs. The first two React chapters are the Phase 12 preview samples.

## Shared concepts

- Teach React state and identity in the React path. Keep the native rendering and offline examples in React Native and link to the React foundations.
- Use the Node.js runtime chapters for the JavaScript scheduling and backpressure explanations. Pair them with the Python chapters for coroutine cancellation and service lifetimes. Keep the HTTP, data and transport examples in their respective runtimes.
- Use AI Engineering for model contracts, hybrid retrieval, authorization, retries and evaluation. Keep LangChain and LangGraph's messages, runnables, checkpoints, and approval APIs with their Python implementations.
- Introduce training and evaluation splits in the digit classifier. Use the later training chapter for regularization and validation curves, and cross-link Applied AI evaluation where it uses a different evaluation unit.
- Teach forces, collisions and easing in the motion foundations. In the later animation paths connect that material to steering, numerical integration and timelines through the distinct worked examples.

## `react`

**Placement** Software engineering / Frontend and mobile / React

Start with basic JavaScript and TypeScript. Send readers to React Native for native layout and device APIs, and to Node.js for the server side of streams and WebSockets.

### React fundamentals

| Chapter                                | Lesson slug                  |
| -------------------------------------- | ---------------------------- |
| 1. Components, rendering, and identity | `react-components-and-state` |
| 2. State, reducers, and shared data    | `react-state-and-reducers`   |
| 3. Forms and validation                | `react-forms-and-validation` |

### Async work and performance

| Chapter                                      | Lesson slug                      |
| -------------------------------------------- | -------------------------------- |
| 4. Effects, refs, and server state           | `react-effects-and-server-state` |
| 5. Scheduling, profiling, and virtualization | `react-rendering-performance`    |

### Routing and testing

| Chapter                                   | Lesson slug                |
| ----------------------------------------- | -------------------------- |
| 6. Typed routing, SSR, and TanStack Start | `react-routing-and-ssr`    |
| 7. Testing and project structure          | `react-feature-boundaries` |

### Browser integrations

| Chapter                                      | Lesson slug                  |
| -------------------------------------------- | ---------------------------- |
| 8. GraphQL, WebSockets, and workers          | `react-browser-integrations` |
| 9. Infinite scrolling, galleries, and timers | `react-browser-patterns`     |

## `react-native`

**Placement** Software engineering / Frontend and mobile / React Native

Read React chapters 1–2 before working through native state. Cross-link React effects and server state from offline queries, and Motion in TypeScript from gestures and animation.

### Foundations

| Chapter                                | Lesson slug                              |
| -------------------------------------- | ---------------------------------------- |
| 1. Expo, native components, and layout | `react-native-expo-and-native-layout`    |
| 2. Navigation and deep links           | `react-native-navigation-and-deep-links` |
| 3. Forms and state                     | `react-native-forms-and-state`           |

### Data and performance

| Chapter                                       | Lesson slug                           |
| --------------------------------------------- | ------------------------------------- |
| 4. Queries, persistence, and offline behavior | `react-native-feature-boundaries`     |
| 5. Lists, images, gestures, and animation     | `react-native-virtualized-list-state` |

### Device capabilities

| Chapter                                                   | Lesson slug                                 |
| --------------------------------------------------------- | ------------------------------------------- |
| 6. Camera, media, location, and clipboard                 | `react-native-camera-and-device-apis`       |
| 7. Notifications, real-time updates, and background tasks | `react-native-notifications-and-background` |

### Testing and delivery

| Chapter                                    | Lesson slug                            |
| ------------------------------------------ | -------------------------------------- |
| 8. Testing, accessibility, and diagnostics | `react-native-testing-and-diagnostics` |
| 9. Builds, updates, and web delivery       | `react-native-builds-and-updates`      |

## `node`

**Placement** Software engineering / Backend services / Node.js and Hono

Start with JavaScript and TypeScript. Read the runtime chapters before workers and real-time transport. Link to the corresponding Python service lessons for cancellation, transactions, and streaming.

### Runtime fundamentals

| Chapter                                    | Lesson slug                     |
| ------------------------------------------ | ------------------------------- |
| 1. The runtime, modules, and configuration | `node-runtime-and-modules`      |
| 2. Async work, files, and streams          | `node-streams-and-backpressure` |

### HTTP and data

| Chapter                                     | Lesson slug                  |
| ------------------------------------------- | ---------------------------- |
| 3. Build an HTTP API with Hono              | `node-hono-api`              |
| 4. Validation, authentication, and security | `node-service-security`      |
| 5. Databases and caching                    | `node-databases-and-caching` |

### Concurrency and real-time services

| Chapter                               | Lesson slug                  |
| ------------------------------------- | ---------------------------- |
| 6. Workers, subprocesses, and scaling | `node-workers-and-processes` |
| 7. Server-Sent Events and WebSockets  | `node-realtime`              |

### Production

| Chapter                                      | Lesson slug                        |
| -------------------------------------------- | ---------------------------------- |
| 8. Reliability, diagnostics, and performance | `node-reliability-and-performance` |
| 9. Tests, graceful shutdown, and deployment  | `node-testing-and-deployment`      |

## `python`

**Placement** Software engineering / Backend services / Python and FastAPI

Start with Python and uv. Read async Python before streaming, then request validation and dependency lifetimes before the production chapters. Link to LangChain for agent streaming.

### Foundations

| Chapter                          | Lesson slug                    |
| -------------------------------- | ------------------------------ |
| 1. Python, uv, and configuration | `python-python-and-uv`         |
| 2. Async Python and concurrency  | `python-async-and-concurrency` |

### FastAPI and data

| Chapter                                   | Lesson slug                        |
| ----------------------------------------- | ---------------------------------- |
| 3. Build and validate a FastAPI API       | `fastapi-service-boundaries`       |
| 4. Dependencies, middleware, and lifespan | `python-dependencies-and-lifespan` |
| 5. Database transactions and caching      | `python-database-and-caching`      |

### Service interfaces

| Chapter                                      | Lesson slug                     |
| -------------------------------------------- | ------------------------------- |
| 6. Authentication and service boundaries     | `python-service-security`       |
| 7. Files, Server-Sent Events, and WebSockets | `python-streaming-and-realtime` |

### Testing and operations

| Chapter                                     | Lesson slug         |
| ------------------------------------------- | ------------------- |
| 8. Test applications and dependencies       | `python-testing`    |
| 9. Reliability, diagnostics, and deployment | `python-deployment` |

## `ai-engineer`

**Placement** Software engineering / Applied AI / AI Engineering

Start with basic Python. Follow model boundaries with retrieval, tool authority, delivery, and evaluation. Link each framework-independent mechanism to its LangChain implementation where one exists.

### Models and design

| Chapter                                     | Lesson slug           |
| ------------------------------------------- | --------------------- |
| 1. Model boundaries and structured output   | `ai-model-boundaries` |
| 2. Model selection, routing, and adaptation | `ai-system-design`    |

### Retrieval and grounding

| Chapter                                   | Lesson slug           |
| ----------------------------------------- | --------------------- |
| 3. Indexing and hybrid retrieval          | `ai-hybrid-retrieval` |
| 4. Evidence, token budgets, and citations | `ai-grounded-answers` |

### Tools and delivery

| Chapter                                   | Lesson slug      |
| ----------------------------------------- | ---------------- |
| 5. Tool authority and durable writes      | `ai-workflows`   |
| 6. Concurrency, deadlines, and retries    | `ai-reliability` |
| 7. Caching, streaming, and degraded modes | `ai-delivery`    |

### Evaluation and operations

| Chapter                                | Lesson slug     |
| -------------------------------------- | --------------- |
| 8. Evaluation and regression tests     | `ai-evaluation` |
| 9. Observability, privacy, and rollout | `ai-operations` |

## `langchain`

**Placement** Software engineering / Applied AI / LangChain and LangGraph

Read AI Engineering model boundaries before runnables and output validation. Cross-link the corresponding retrieval, tool authority, and evaluation chapters. Read Python request validation and streaming before serving an agent through FastAPI.

### Models and chains

| Chapter                                     | Lesson slug                      |
| ------------------------------------------- | -------------------------------- |
| 1. The ecosystem, chat models, and messages | `langchain-models-and-messages`  |
| 2. Runnables and structured output          | `langchain-runnables-and-output` |

### Agents and workflows

| Chapter                                 | Lesson slug                   |
| --------------------------------------- | ----------------------------- |
| 3. Tools, agents, and context           | `langchain-tools-and-agents`  |
| 4. Graph state, checkpoints, and memory | `langchain-state-and-memory`  |
| 5. Durable approvals                    | `langchain-durable-approvals` |

### Retrieval and serving

| Chapter                               | Lesson slug                       |
| ------------------------------------- | --------------------------------- |
| 6. Retrieval and grounded generation  | `langchain-retrieval-and-rag`     |
| 7. Streaming an agent through FastAPI | `langchain-streaming-and-serving` |

### Testing and operations

| Chapter                         | Lesson slug                              |
| ------------------------------- | ---------------------------------------- |
| 8. Tests and evaluation         | `langchain-tests-and-evaluation`         |
| 9. Observability and deployment | `langchain-observability-and-deployment` |

## `neural-networks-and-deep-learning-python`

**Placement** Machine learning / Neural networks with Python and Deep learning

Keep the existing Neural networks path, from the perceptron through the training capstone, as the first sequence. Start the book material after the capstone with Python, arrays and basic algebra. Read book chapters 1–3 before chapters 4–6. Use the digit classifier across both new paths and link the lessons on backpropagation and evaluation to their existing hand-worked counterparts.

### Learning basics (Neural networks with Python)

| Chapter                           | Lesson slug                        |
| --------------------------------- | ---------------------------------- |
| 1. Recognizing handwritten digits | `recognizing-handwritten-digits`   |
| 2. Backpropagation                | `digit-classifier-backpropagation` |
| 3. Improving how networks learn   | `improving-learning`               |

### Expressivity and depth (Deep learning)

| Chapter                                | Lesson slug               |
| -------------------------------------- | ------------------------- |
| 4. Universal approximation             | `universal-approximation` |
| 5. Why deep networks are hard to train | `training-deep-networks`  |

### Deep learning (Deep learning)

| Chapter                                            | Lesson slug              |
| -------------------------------------------------- | ------------------------ |
| 6. Convolutional networks and modern deep learning | `convolutional-networks` |

## `foundation-pixijs-animation`

**Placement** Animation and physics / Motion in TypeScript, Simulation, and Graphics

Start with TypeScript and the browser. Introduce trigonometry before 2D motion and collision response. Complete the 2D and coordinate rotation lessons before kinematics and 3D projection.

### Animation basics (Motion in TypeScript)

| Chapter                                | Lesson slug                       | Printed page |
| -------------------------------------- | --------------------------------- | ------------ |
| 1. Basic animation concepts            | `motion-basic-animation-concepts` | 3            |
| 2. PixiJS and TypeScript for animation | `motion-pixijs-and-typescript`    | 13           |
| 3. Trigonometry for animation          | `motion-trigonometry`             | 51           |
| 4. Rendering techniques                | `motion-rendering-techniques`     | 83           |

### Basic motion (Motion in TypeScript)

| Chapter                      | Lesson slug                      | Printed page |
| ---------------------------- | -------------------------------- | ------------ |
| 5. Velocity and acceleration | `position-velocity-and-time`     | 121          |
| 6. Boundaries and friction   | `motion-boundaries-and-friction` | 147          |
| 7. Dragging and throwing     | `motion-dragging-and-throwing`   | 173          |

### Advanced motion (Simulation)

| Chapter                                    | Lesson slug                    | Printed page |
| ------------------------------------------ | ------------------------------ | ------------ |
| 8. Easing and springing                    | `motion-easing-and-springing`  | 189          |
| 9. Collision detection                     | `motion-collision-detection`   | 223          |
| 10. Coordinate rotation and angled bounces | `motion-coordinate-rotation`   | 249          |
| 11. Billiard ball physics                  | `motion-billiard-ball-physics` | 275          |
| 12. Particle attraction and gravity        | `motion-particle-attraction`   | 305          |
| 13. Forward kinematics and walk cycles     | `motion-forward-kinematics`    | 323          |
| 14. Inverse kinematics                     | `motion-inverse-kinematics`    | 349          |

### 3D animation (Graphics)

| Chapter                              | Lesson slug                   | Printed page |
| ------------------------------------ | ----------------------------- | ------------ |
| 15. 3D basics                        | `motion-3d-basics`            | 375          |
| 16. 3D lines and fills               | `motion-3d-lines-and-fills`   | 421          |
| 17. Backface culling and 3D lighting | `motion-culling-and-lighting` | 451          |

### Additional techniques (Graphics)

| Chapter             | Lesson slug              | Printed page |
| ------------------- | ------------------------ | ------------ |
| 18. Matrix math     | `motion-matrix-math`     | 473          |
| 19. Tips and tricks | `motion-tips-and-tricks` | 487          |

## `advanced-pixijs-animation`

**Placement** Animation and physics / Spatial simulation and Advanced graphics

Read foundation trigonometry, collision and coordinate rotation before spatial simulation. Read the foundation 3D and matrix lessons before perspective, meshes and shaders. Link tweening back to easing and springing.

### Spatial simulation (Spatial simulation)

| Chapter                         | Lesson slug                     | Printed page |
| ------------------------------- | ------------------------------- | ------------ |
| 1. Advanced collision detection | `advanced-collision-detection`  | 1            |
| 2. Steering behaviors           | `advanced-steering-behaviors`   | 49           |
| 3. Isometric projection         | `advanced-isometric-projection` | 99           |
| 4. Pathfinding                  | `advanced-pathfinding`          | 155          |

### Input and physics (Spatial simulation)

| Chapter                        | Lesson slug                      | Printed page |
| ------------------------------ | -------------------------------- | ------------ |
| 5. Camera and microphone input | `advanced-camera-and-microphone` | 197          |
| 6. Numerical integration       | `advanced-numerical-integration` | 237          |

### Projection and rendering (Advanced graphics)

| Chapter                              | Lesson slug                              | Printed page |
| ------------------------------------ | ---------------------------------------- | ------------ |
| 7. 3D transforms and perspective     | `advanced-3d-transforms-and-perspective` | 275          |
| 8. Drawing paths and textured meshes | `advanced-drawing-paths-and-meshes`      | 311          |
| 9. Fragment shaders and filters      | `advanced-fragment-shaders-and-filters`  | 359          |

### Tweening (Advanced graphics)

| Chapter                  | Lesson slug                     | Printed page |
| ------------------------ | ------------------------------- | ------------ |
| 10. Tweens and timelines | `advanced-tweens-and-timelines` | 399          |
