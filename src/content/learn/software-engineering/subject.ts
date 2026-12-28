import architecture from './architecture-and-code-structure.md?lesson'
import reactFoundations from './react-components-and-state.md?lesson'
import reactState from './react-state-and-reducers.md?lesson'
import nodeFoundations from './node-event-loop.md?lesson'
import react from './react-feature-boundaries.md?lesson'
import reactNativeState from './react-native-virtualized-list-state.md?lesson'
import streamFlow from './node-streams-and-backpressure.md?lesson'
import reactNative from './react-native-feature-boundaries.md?lesson'
import nodeAndBun from './node-and-bun-service-boundaries.md?lesson'
import fastapi from './fastapi-service-boundaries.md?lesson'
import rust from './rust-migration.md?lesson'
import aiWorkflows from './ai-workflows.md?lesson'
import aiEvaluation from './ai-evaluation.md?lesson'

export const softwareEngineering = {
  slug: 'software-engineering',
  title: 'Software engineering',
  summary:
    'Explore how React features, backend services and AI workflows behave through practical examples.',
  paths: [
    {
      slug: 'architecture',
      title: 'Architecture and code structure',
      summary:
        'Give rules clear owners and design module boundaries that hold as the code grows.',
      lessons: [
        {
          slug: 'architecture-and-code-structure',
          title: 'Architecture and code structure',
          summary: 'Give one module ownership of rules that change together.',
          introduction:
            'Follow a change to the lesson catalog and see which callers need to know about it.',
          difficulty: 'introductory',
          status: 'published',
          experiment: 'catalog-boundary',
          body: architecture,
        },
      ],
    },
    {
      slug: 'frontend-and-mobile',
      title: 'Frontend and mobile',
      summary:
        'Trace how state, data and platform behavior shape web and native interfaces.',
      paths: [
        {
          slug: 'react',
          title: 'React',
          summary:
            'Decide what owns state and how long it should live in a web feature.',
          lessons: [
            {
              slug: 'react-components-and-state',
              title: 'Components, rendering, and identity',
              summary:
                'Predict which row keeps a draft after the list is reordered.',
              introduction:
                'How does React decide what to update and which state to keep? Follow a render through to the DOM, then try the same list reorder with two different key strategies.',
              difficulty: 'introductory',
              status: 'published',
              body: reactFoundations,
            },
            {
              slug: 'react-state-and-reducers',
              title: 'State, reducers, and shared data',
              summary:
                'Trace state through a render, implement undo and redo, and share notifications across features.',
              introduction:
                'Where should state live when several events change it or several components need it? Use an undoable counter and a shared inbox to compare two approaches.',
              difficulty: 'introductory',
              status: 'published',
              body: reactState,
            },
            {
              slug: 'react-feature-boundaries',
              title: 'React feature boundaries',
              summary:
                'Give route data, component state, and derived values clear owners.',
              introduction:
                'Start with the perceptron reader and decide what should survive a reload or a change of lesson.',
              difficulty: 'introductory',
              status: 'published',
              body: react,
            },
          ],
        },
        {
          slug: 'react-native',
          title: 'React Native',
          summary:
            'Build native features that can share behavior and cope with offline changes.',
          lessons: [
            {
              slug: 'react-native-virtualized-list-state',
              title: 'State lifetime in React Native lists',
              summary:
                'Follow an unsaved draft as a virtualized row unmounts and returns.',
              introduction:
                'Use a small scrollable catalog to decide which state belongs to a row and which belongs to the screen.',
              difficulty: 'introductory',
              status: 'published',
              experiment: 'virtualized-list-state',
              body: reactNativeState,
            },
            {
              slug: 'react-native-feature-boundaries',
              title: 'React Native feature boundaries',
              summary:
                'Share bookmark behavior and give storage and navigation platform adapters.',
              introduction:
                'Trace an offline bookmark through local storage, reconnection, and acknowledgement.',
              difficulty: 'intermediate',
              status: 'published',
              body: reactNative,
            },
          ],
        },
      ],
    },
    {
      slug: 'backend-services',
      title: 'Backend services',
      summary:
        'Design services around request handling, validation and repeatable operations.',
      paths: [
        {
          slug: 'node-and-bun',
          title: 'Node.js and Bun',
          summary:
            'Follow how Node.js schedules requests, then design a service that can safely retry an import.',
          lessons: [
            {
              slug: 'node-event-loop',
              title: 'How the Node.js event loop handles two requests',
              summary:
                'Compare waiting for I/O with occupying the JavaScript thread.',
              introduction:
                'Follow a slow lesson import and a quick request that arrives while the import is in progress.',
              difficulty: 'introductory',
              status: 'published',
              experiment: 'node-event-loop',
              body: nodeFoundations,
            },
            {
              slug: 'node-streams-and-backpressure',
              title: 'Node.js streams and backpressure',
              summary:
                'See what a slow destination queues when the producer keeps sending.',
              introduction:
                'Follow the same batch of lesson records through two streams and see what changes when the producer waits for the destination.',
              difficulty: 'introductory',
              status: 'published',
              experiment: 'stream-backpressure',
              body: streamFlow,
            },
            {
              slug: 'node-and-bun-service-boundaries',
              title: 'Service boundaries in Node.js and Bun',
              summary:
                'Make a lesson import safe to retry after a lost response.',
              introduction:
                'Follow one import through the HTTP handler, the use case, and the storage adapter.',
              difficulty: 'intermediate',
              status: 'published',
              experiment: 'import-retry',
              body: nodeAndBun,
            },
          ],
        },
        {
          slug: 'python-and-fastapi',
          title: 'Python and FastAPI',
          summary:
            'Give request validation and service rules their own boundaries.',
          lessons: [
            {
              slug: 'fastapi-service-boundaries',
              title: 'Service boundaries in Python and FastAPI',
              summary: 'Separate request validation from the import rules.',
              introduction:
                'Apply the same import boundary in Python, with a small FastAPI endpoint that plans an import.',
              difficulty: 'intermediate',
              status: 'published',
              body: fastapi,
            },
          ],
        },
      ],
    },
    {
      slug: 'migration-and-interoperability',
      title: 'Migration and interoperability',
      summary:
        'Port a module to Rust and check that its callers see the same results.',
      lessons: [
        {
          slug: 'rust-migration',
          title: 'Migrate a small module to Rust',
          summary:
            'Compare behavior against shared fixtures before migrating callers.',
          introduction:
            'Port one slug validation rule to Rust and keep the result and error contract stable.',
          difficulty: 'intermediate',
          status: 'published',
          body: rust,
        },
      ],
    },
    {
      slug: 'applied-ai',
      title: 'Applied AI',
      summary:
        'Build and evaluate bounded workflows with examples using LangChain and LangGraph.',
      lessons: [
        {
          slug: 'ai-workflows',
          title: 'AI workflows and tool boundaries',
          summary:
            'Constrain model-driven choices with a small, validated contract.',
          introduction:
            'Design a lesson recommendation workflow and decide which steps belong to the application.',
          difficulty: 'intermediate',
          status: 'published',
          body: aiWorkflows,
        },
        {
          slug: 'ai-evaluation',
          title: 'Evaluate an AI workflow by stage',
          summary:
            'Measure candidate retrieval before judging generated answers.',
          introduction:
            'Use a fixture catalog to see which lessons a retriever actually gave to the ranking step.',
          difficulty: 'intermediate',
          status: 'published',
          experiment: 'retrieval-evaluation',
          body: aiEvaluation,
        },
      ],
    },
  ],
}
