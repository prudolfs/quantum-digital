import { lazy, Suspense, type ComponentType } from 'react'
import { ClientOnly, lazyRouteComponent } from '@tanstack/react-router'
import CatalogBoundaryLab from './catalog-boundary-lab'
import ImportRetryLab from './import-retry-lab'
import RetrievalEvaluationLab from './retrieval-evaluation-lab'
import type { learnExperimentIds } from './ids'
import { PerceptronFigure, sampleScore } from './perceptron-figure'

const PerceptronControls = lazy(() => import('./perceptron-controls'))

function PerceptronFallback() {
  return (
    <>
      <PerceptronFigure />
      <p className="learn-static-result">
        At threshold 0.50, Sample A scores {sampleScore.toFixed(2)} and belongs
        to class 1. At threshold 0.65, the same sample belongs to class 0.
      </p>
    </>
  )
}

function PerceptronExperiment() {
  return (
    <ClientOnly fallback={<PerceptronFallback />}>
      <Suspense fallback={<PerceptronFallback />}>
        <PerceptronControls />
      </Suspense>
    </ClientOnly>
  )
}

const experiments = {
  'perceptron-threshold': PerceptronExperiment,
  'activation-curves': lazyRouteComponent(() => import('./activation-lab')),
  'forward-pass': lazyRouteComponent(() => import('./forward-lab')),
  'squared-error': lazyRouteComponent(() => import('./loss-lab')),
  'gradient-steps': lazyRouteComponent(() => import('./gradient-lab')),
  'backward-pass': lazyRouteComponent(() => import('./backprop-lab')),
  'training-run': lazyRouteComponent(() => import('./generalization-lab')),
  'react-state-identity': lazyRouteComponent(() => import('./react-state-lab')),
  'node-event-loop': lazyRouteComponent(() => import('./node-event-loop-lab')),
  'virtualized-list-state': lazyRouteComponent(
    () => import('./virtualized-list-lab'),
  ),
  'stream-backpressure': lazyRouteComponent(() => import('./backpressure-lab')),
  'network-capstone': lazyRouteComponent(
    () => import('./network-capstone-lab'),
  ),
  'frame-rate-motion': lazyRouteComponent(
    () => import('./frame-rate-motion-lab'),
  ),
  'catalog-boundary': CatalogBoundaryLab,
  'import-retry': ImportRetryLab,
  'retrieval-evaluation': RetrievalEvaluationLab,
} satisfies Record<(typeof learnExperimentIds)[number], ComponentType>

export function LessonExperiment({ id }: { id: keyof typeof experiments }) {
  const Experiment = experiments[id]
  return (
    <section
      aria-label={
        id === 'perceptron-threshold'
          ? 'Perceptron threshold experiment'
          : 'Lesson experiment'
      }
      className="learn-experiment"
    >
      <Experiment />
    </section>
  )
}
