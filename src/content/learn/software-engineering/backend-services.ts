import nodeRuntime from './node-runtime-and-modules.md?lesson'
import nodeStreams from './node-streams-and-backpressure.md?lesson'
import nodeHttp from './node-hono-api.md?lesson'
import nodeSecurity from './node-service-security.md?lesson'
import nodeDatabase from './node-databases-and-caching.md?lesson'
import nodeConcurrency from './node-workers-and-processes.md?lesson'
import nodeRealtime from './node-realtime.md?lesson'
import nodeReliability from './node-reliability-and-performance.md?lesson'
import nodeTesting from './node-testing-and-deployment.md?lesson'
import pythonEnvironment from './python-python-and-uv.md?lesson'
import pythonConcurrency from './python-async-and-concurrency.md?lesson'
import pythonHttp from './fastapi-service-boundaries.md?lesson'
import pythonLifespan from './python-dependencies-and-lifespan.md?lesson'
import pythonDatabase from './python-database-and-caching.md?lesson'
import pythonSecurity from './python-service-security.md?lesson'
import pythonRealtime from './python-streaming-and-realtime.md?lesson'
import pythonTesting from './python-testing.md?lesson'
import pythonDeployment from './python-deployment.md?lesson'

export const backendServices = {
  slug: 'backend-services',
  title: 'Backend services',
  summary:
    'Follow requests through concurrency, validation, storage, streaming and deployment.',
  paths: [
    {
      slug: 'node-and-hono',
      title: 'Node.js and Hono',
      summary:
        'Build TypeScript services with Node.js and Hono, from modules and streams to testing and deployment.',
      sections: [
        {
          title: 'Runtime fundamentals',
          lessons: [
            {
              slug: 'node-runtime-and-modules',
              title: 'The runtime, modules, and configuration',
              summary:
                'Validate startup configuration and see how Node.js runs server modules.',
              introduction:
                'Set a port and a deployment mode, then see how the startup parser handles an invalid value.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['node-runtime-and-modules'],
              body: nodeRuntime,
            },
            {
              slug: 'node-streams-and-backpressure',
              title: 'Async work, files, and streams',
              summary:
                'Bound concurrent work and stream a file through compression.',
              introduction:
                'Follow a file from the source through gzip and into a destination. Then try a missing input and check which files remain.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['stream-pressure'],
              body: nodeStreams,
            },
          ],
        },
        {
          title: 'HTTP and data',
          lessons: [
            {
              slug: 'node-hono-api',
              title: 'Build an HTTP API with Hono',
              summary:
                'Validate requests and paginate an in-memory catalog with Hono.',
              introduction:
                'Follow a request through a schema, a route and a response. Try a valid cursor and an invalid item together with the catalog tests.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['node-hono-api'],
              body: nodeHttp,
            },
            {
              slug: 'node-service-security',
              title: 'Validation, authentication, and security',
              summary:
                'Enforce authorization at the service boundary and verify a password hash.',
              introduction:
                'Trace the difference between identifying the caller and deciding what that caller can do. Run a local hash round trip with dummy input.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['node-service-security', 'upload-budget'],
              body: nodeSecurity,
            },
            {
              slug: 'node-databases-and-caching',
              title: 'Databases and caching',
              summary:
                'Keep related database writes atomic and cache derived results.',
              introduction:
                'Commit two catalog rows together, then introduce a duplicate slug and observe which rows survive.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['node-databases-and-caching', 'atomic-write'],
              body: nodeDatabase,
            },
          ],
        },
        {
          title: 'Concurrency and real-time services',
          lessons: [
            {
              slug: 'node-workers-and-processes',
              title: 'Workers, subprocesses, and scaling',
              summary:
                'Choose between JavaScript workers, subprocesses and service replicas.',
              introduction:
                'Split a calculation between workers and compare how a subprocess reports its result.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['node-workers-and-processes'],
              body: nodeConcurrency,
            },
            {
              slug: 'node-realtime',
              title: 'Server-Sent Events and WebSockets',
              summary:
                'Choose between streamed server updates and two-way messages.',
              introduction:
                'Watch progress arrive over SSE, then connect two WebSocket clients and observe the broadcast.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['node-realtime'],
              body: nodeRealtime,
            },
          ],
        },
        {
          title: 'Production',
          lessons: [
            {
              slug: 'node-reliability-and-performance',
              title: 'Reliability, diagnostics, and performance',
              summary:
                'Set time limits and retry a transient failure within a bounded budget.',
              introduction:
                'Follow a fixture that fails twice before returning a result. Compare the attempt timeout with cancellation of the whole operation.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['node-reliability-and-performance'],
              body: nodeReliability,
            },
            {
              slug: 'node-testing-and-deployment',
              title: 'Tests, graceful shutdown, and deployment',
              summary:
                'Test API contracts, drain the HTTP listener and package a small container.',
              introduction:
                'Run the catalog tests against the application factory, then swap in the draining server entry point.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['node-testing-and-deployment'],
              body: nodeTesting,
            },
          ],
        },
      ],
    },
    {
      slug: 'python-and-fastapi',
      title: 'Python and FastAPI',
      summary:
        'Build Python services with uv and FastAPI, from async work and validation to streaming and operations.',
      sections: [
        {
          title: 'Foundations',
          lessons: [
            {
              slug: 'python-python-and-uv',
              title: 'Python, uv, and configuration',
              summary:
                'Select a Python version with uv and validate service settings.',
              introduction:
                'Try a valid request timeout and an invalid one, then see which settings source wins.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['python-python-and-uv'],
              body: pythonEnvironment,
            },
            {
              slug: 'python-async-and-concurrency',
              title: 'Async Python and concurrency',
              summary:
                'Run independent requests concurrently and bound their lifetime.',
              introduction:
                'Fan out to two local fixtures and shorten the deadline to see which work gets cancelled.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['python-async-and-concurrency'],
              body: pythonConcurrency,
            },
          ],
        },
        {
          title: 'FastAPI and data',
          lessons: [
            {
              slug: 'fastapi-service-boundaries',
              title: 'Build and validate a FastAPI API',
              summary:
                'Validate input and paginate through an in-memory FastAPI catalog.',
              introduction:
                'Create and update items, follow the cursor, and see how an invalid body is reported.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['fastapi-service-boundaries', 'cursor-page'],
              body: pythonHttp,
            },
            {
              slug: 'python-dependencies-and-lifespan',
              title: 'Dependencies, middleware, and lifespan',
              summary:
                'Create shared resources at startup and trace requests through middleware.',
              introduction:
                'Bring up the catalog service and use a request ID to correlate the response with its log entry.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['python-dependencies-and-lifespan'],
              body: pythonLifespan,
            },
            {
              slug: 'python-database-and-caching',
              title: 'Database transactions and caching',
              summary:
                'Place a transaction around related writes and choose a cache freshness window.',
              introduction:
                'Try a batch containing a duplicate key and check that none of its changes reach the SQLite database.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['python-database-and-caching', 'cache-window'],
              body: pythonDatabase,
            },
          ],
        },
        {
          title: 'Service interfaces',
          lessons: [
            {
              slug: 'python-service-security',
              title: 'Authentication and service boundaries',
              summary:
                'Distinguish a missing credential from an authenticated caller without permission.',
              introduction:
                'Send the same write request with no token, a read-only token and a write token.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['python-service-security'],
              body: pythonSecurity,
            },
            {
              slug: 'python-streaming-and-realtime',
              title: 'Files, Server-Sent Events, and WebSockets',
              summary:
                'Choose a file response, SSE stream or WebSocket for the direction of data flow.',
              introduction:
                'Download a fixture, follow a progress stream and watch a message reach another connected client.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['python-streaming-and-realtime'],
              body: pythonRealtime,
            },
          ],
        },
        {
          title: 'Testing and operations',
          lessons: [
            {
              slug: 'python-testing',
              title: 'Test applications and dependencies',
              summary:
                'Exercise catalog routes and override dependencies with trusted local fixtures.',
              introduction:
                'Follow the supplied tests through request validation, item updates and dependency overrides.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['python-testing'],
              body: pythonTesting,
            },
            {
              slug: 'python-deployment',
              title: 'Reliability, diagnostics, and deployment',
              summary:
                'Profile a fixture and configure a service for deployment and shutdown.',
              introduction:
                'Separate request timing from CPU cost, then inspect how a locked service image starts and stops.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['python-deployment'],
              body: pythonDeployment,
            },
          ],
        },
      ],
    },
  ],
}
