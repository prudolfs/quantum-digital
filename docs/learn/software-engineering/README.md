# Software engineering learning path

## Learning paths in the preview

- **React** starts with [Components, rendering, and identity](../../../src/content/learn/software-engineering/react-components-and-state.md), including the Vite practice project. Nine lessons cover state, forms, async work, performance, routing, testing, and browser integrations.
- **React Native** starts with [Expo, native components, and layout](../../../src/content/learn/software-engineering/react-native-expo-and-native-layout.md), including the Expo practice project. Nine lessons cover navigation, state, offline data, native rendering, device APIs, testing, and delivery.
- [How the Node.js event loop handles two requests](../../../src/content/learn/software-engineering/node-event-loop.md) compares a pending I/O operation with synchronous JavaScript.
- [Node.js streams and backpressure](../../../src/content/learn/software-engineering/node-streams-and-backpressure.md) extends the Node.js path with two queues feeding a slower destination. Follow it with _Service boundaries in Node.js and Bun_ to look at batch commits and safe retries.

See the [Learn plan](../../learn-plan.md) for phase checkpoints.

## Applied lessons in the preview

Six applied lessons are available at `/learn/software-engineering`. The running example is a lesson catalog with web and mobile readers, a bulk importer, and recommendations.

| Lesson                                                                                                                      | What to practice                                                                   |
| --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [Architecture and code structure](../../../src/content/learn/software-engineering/architecture-and-code-structure.md)       | Compare how many files change when a catalog rule has one owner.                   |
| [Service boundaries in Node.js and Bun](../../../src/content/learn/software-engineering/node-and-bun-service-boundaries.md) | Compare import retries after a response is lost.                                   |
| [Service boundaries in Python and FastAPI](../../../src/content/learn/software-engineering/fastapi-service-boundaries.md)   | Test request validation and the import use case at their own boundaries.           |
| [Migrate a small module to Rust](../../../src/content/learn/software-engineering/rust-migration.md)                         | Specify a stable validation contract and check the same fixtures in both runtimes. |
| [AI workflows and tool boundaries](../../../src/content/learn/software-engineering/ai-workflows.md)                         | Validate ranking results and give the model a bounded role in a fixed workflow.    |
| [Evaluate an AI workflow by stage](../../../src/content/learn/software-engineering/ai-evaluation.md)                        | Compare fixture retrievers and measure recall before judging answers.              |

Review the path using its previous and next links. Try both modes in the import lab, then compare the two retrievers on a query with expected lessons and one with no match. The [Learn architecture](../architecture.md) describes how the same feature boundaries apply in this repo.
