import architecture from './architecture-and-code-structure.md?lesson'
import react from './react-feature-boundaries.md?lesson'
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
    'Design clear module boundaries, reliable services, and measurable AI workflows.',
  topics: [
    {
      slug: 'architecture-and-interfaces',
      title: 'Architecture and interfaces',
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
    {
      slug: 'services-and-migrations',
      title: 'Services and migrations',
      lessons: [
        {
          slug: 'node-and-bun-service-boundaries',
          title: 'Service boundaries in Node.js and Bun',
          summary: 'Make a lesson import safe to retry after a lost response.',
          introduction:
            'Follow one import through the HTTP handler, the use case, and the storage adapter.',
          difficulty: 'intermediate',
          status: 'published',
          experiment: 'import-retry',
          body: nodeAndBun,
        },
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
