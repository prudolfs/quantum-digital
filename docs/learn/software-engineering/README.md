# Software engineering learning path

These drafts teach code structure through decisions that carry across web, mobile, backend and AI projects. Start with one change a team needs to make, then trace which contracts and files it should affect.

| Lesson                                                                        | What to practice                                                                                           |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [Architecture and code structure](architecture-and-code-structure.md)         | Draw dependency arrows, design a small module API and recognize when a package boundary earns its cost.    |
| [React and React Native feature boundaries](react-and-react-native.md)        | Give each kind of state one owner and isolate platform-specific behavior.                                  |
| [Service architecture with Node.js, Bun and FastAPI](service-architecture.md) | Separate the transport, use case and adapters. Model deadlines and retries at the operation boundary.      |
| [AI workflows and tool boundaries](ai-workflows.md)                           | Start with a fixed flow, constrain model-driven choices and evaluate retrieval and outcomes independently. |

A small lesson catalog is the running example. Start with finding and rendering a lesson, then consider a mobile viewer, a bulk import and suggested lesson references. Each step introduces a different reason to draw a boundary. See [Learn architecture](../architecture.md) for how the first step applies to Quantum Digital.
