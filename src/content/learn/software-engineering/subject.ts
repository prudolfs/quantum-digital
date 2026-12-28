import { backendServices } from './backend-services'
import { frontendAndMobile } from './frontend-and-mobile'
import architecture from './architecture-and-code-structure.md?lesson'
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
    frontendAndMobile,
    backendServices,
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
