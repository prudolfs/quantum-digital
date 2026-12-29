import modelBoundaries from './ai-model-boundaries.md?lesson'
import systemDesign from './ai-system-design.md?lesson'
import hybridRetrieval from './ai-hybrid-retrieval.md?lesson'
import groundedAnswers from './ai-grounded-answers.md?lesson'
import toolAuthority from './ai-workflows.md?lesson'
import aiReliability from './ai-reliability.md?lesson'
import aiDelivery from './ai-delivery.md?lesson'
import aiEvaluation from './ai-evaluation.md?lesson'
import aiOperations from './ai-operations.md?lesson'
import modelMessages from './langchain-models-and-messages.md?lesson'
import runnables from './langchain-runnables-and-output.md?lesson'
import toolsAndAgents from './langchain-tools-and-agents.md?lesson'
import stateAndMemory from './langchain-state-and-memory.md?lesson'
import durableApprovals from './langchain-durable-approvals.md?lesson'
import langchainRetrieval from './langchain-retrieval-and-rag.md?lesson'
import langchainStreaming from './langchain-streaming-and-serving.md?lesson'
import langchainTesting from './langchain-tests-and-evaluation.md?lesson'
import langchainOperations from './langchain-observability-and-deployment.md?lesson'

export const appliedAI = {
  slug: 'applied-ai',
  title: 'Applied AI',
  summary:
    'Design, evaluate and operate model-backed applications, then implement the same boundaries in LangChain and LangGraph.',
  paths: [
    {
      slug: 'ai-engineering',
      title: 'AI Engineering',
      summary:
        'Build a documentation assistant and test its boundaries, retrieval, tool authority and delivery.',
      nextPath: 'applied-ai/langchain-and-langgraph',
      sections: [
        {
          title: 'Models and design',
          lessons: [
            {
              slug: 'ai-model-boundaries',
              title: 'Model boundaries and structured output',
              summary:
                'Budget model context and validate structured responses at the application boundary.',
              introduction:
                'Follow a routing response from the model adapter through schema validation and a domain check.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['ai-model-boundaries'],
              body: modelBoundaries,
            },
            {
              slug: 'ai-system-design',
              title: 'Model selection, routing, and adaptation',
              summary:
                'Choose a system design and model using measurable requirements.',
              introduction:
                'Compare model and retrieval approaches for a documentation assistant, then decide what to measure on held-out examples.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['ai-system-design'],
              body: systemDesign,
            },
          ],
        },
        {
          title: 'Retrieval and grounding',
          lessons: [
            {
              slug: 'ai-hybrid-retrieval',
              title: 'Indexing and hybrid retrieval',
              summary:
                'Combine lexical and semantic rankings for the evidence a reader may access.',
              introduction:
                'Fuse two rankings and inspect what happens when the same result appears twice or falls outside the reader’s access scope.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['retrieval-depth', 'rank-fusion'],
              body: hybridRetrieval,
            },
            {
              slug: 'ai-grounded-answers',
              title: 'Evidence, token budgets, and citations',
              summary:
                'Pack evidence into a budget and check citations against the supplied excerpts.',
              introduction:
                'Try a reply with a supported quote, then see what happens when the source ID or quote is unavailable.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['ai-grounded-answers', 'citation-span'],
              body: groundedAnswers,
            },
          ],
        },
        {
          title: 'Tools and delivery',
          lessons: [
            {
              slug: 'ai-workflows',
              title: 'Tool authority and durable writes',
              summary:
                'Bind approval to one draft operation and apply the write idempotently.',
              introduction:
                'Use a local SQLite fixture to see which draft an approval authorizes and what a repeated save returns.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['ai-workflows'],
              body: toolAuthority,
            },
            {
              slug: 'ai-reliability',
              title: 'Concurrency, deadlines, and retries',
              summary:
                'Set concurrency limits, bound retry attempts and enforce a total deadline.',
              introduction:
                'Send a finite batch through a fixed worker pool and check how order and deadlines interact.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['ai-reliability', 'batch-admission'],
              body: aiReliability,
            },
            {
              slug: 'ai-delivery',
              title: 'Caching, streaming, and degraded modes',
              summary:
                'Scope cache keys and define streamed completion and degraded responses.',
              introduction:
                'Compare cache entries before and after the reader’s access changes, then trace what clients can expect from a partial response.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['ai-delivery'],
              body: aiDelivery,
            },
          ],
        },
        {
          title: 'Evaluation and operations',
          lessons: [
            {
              slug: 'ai-evaluation',
              title: 'Evaluation and regression tests',
              summary:
                'Measure retrieval, grounding and tool behavior with regression fixtures.',
              introduction:
                'Run the documentation assistant’s tests against rejected responses, access boundaries, retries and repeated writes.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['ai-evaluation'],
              body: aiEvaluation,
            },
            {
              slug: 'ai-operations',
              title: 'Observability, privacy, and rollout',
              summary:
                'Trace latency and failures while protecting the data copied into logs.',
              introduction:
                'Follow a slow answer across its dependencies and use staged rollout signals to decide whether to promote the change.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['ai-operations'],
              body: aiOperations,
            },
          ],
        },
      ],
    },
    {
      slug: 'langchain-and-langgraph',
      title: 'LangChain and LangGraph',
      summary:
        'Apply model, retrieval and workflow boundaries through LangChain, LangGraph and FastAPI.',
      sections: [
        {
          title: 'Models and chains',
          lessons: [
            {
              slug: 'langchain-models-and-messages',
              title: 'The ecosystem, chat models, and messages',
              summary:
                'Send role-annotated messages and stream a scripted model response.',
              introduction:
                'Use a local fake chat model to inspect messages and read the chunks that arrive during streaming.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['langchain-models-and-messages'],
              body: modelMessages,
            },
            {
              slug: 'langchain-runnables-and-output',
              title: 'Runnables and structured output',
              summary:
                'Compose a prompt, model and parser around a typed response.',
              introduction:
                'Extract a support ticket from a scripted response and validate its fields before passing it on.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['langchain-runnables-and-output'],
              body: runnables,
            },
          ],
        },
        {
          title: 'Agents and workflows',
          lessons: [
            {
              slug: 'langchain-tools-and-agents',
              title: 'Tools, agents, and context',
              summary:
                'Give a tool access to trusted context and constrain its work to the current tenant.',
              introduction:
                'Use a scripted inventory agent to compare the stock each tenant is allowed to see.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['langchain-tools-and-agents'],
              body: toolsAndAgents,
            },
            {
              slug: 'langchain-state-and-memory',
              title: 'Graph state, checkpoints, and memory',
              summary:
                'Distinguish thread checkpoints from preferences shared across threads.',
              introduction:
                'Write a preference in one thread, then start a second thread to see what carries over.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['langchain-state-and-memory', 'prompt-window'],
              body: stateAndMemory,
            },
            {
              slug: 'langchain-durable-approvals',
              title: 'Durable approvals',
              summary: 'Pause for review and resume from a stored checkpoint.',
              introduction:
                'Reopen a SQLite checkpoint and resume with the same thread ID after a human decision.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['langchain-durable-approvals'],
              body: durableApprovals,
            },
          ],
        },
        {
          title: 'Retrieval and serving',
          lessons: [
            {
              slug: 'langchain-retrieval-and-rag',
              title: 'Retrieval and grounded generation',
              summary:
                'Retrieve evidence within scope and validate the model’s citation IDs.',
              introduction:
                'Build an in-memory index and compare what each tenant receives before the model composes an answer.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['langchain-retrieval-and-rag'],
              body: langchainRetrieval,
            },
            {
              slug: 'langchain-streaming-and-serving',
              title: 'Streaming an agent through FastAPI',
              summary:
                'Serve an agent through FastAPI and define which events clients receive.',
              introduction:
                'Use the public inventory fixture to compare the JSON response with the event stream and its completion signal.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['langchain-streaming-and-serving'],
              body: langchainStreaming,
            },
          ],
        },
        {
          title: 'Testing and operations',
          lessons: [
            {
              slug: 'langchain-tests-and-evaluation',
              title: 'Tests and evaluation',
              summary:
                'Test retrieval, permissions, checkpoint resume and API responses.',
              introduction:
                'Run the local tests with scripted model responses and see how they enforce the workflow’s boundaries.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['langchain-tests-and-evaluation'],
              body: langchainTesting,
            },
            {
              slug: 'langchain-observability-and-deployment',
              title: 'Observability and deployment',
              summary:
                'Allowlist trace fields and manage framework upgrades through staged rollout.',
              introduction:
                'Inspect a trace payload that includes operational details while leaving the underlying request content out of the trace.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: [
                'langchain-observability-and-deployment',
                'trace-fields',
              ],
              body: langchainOperations,
            },
          ],
        },
      ],
    },
  ],
}
