import type { ComponentType } from 'react'
import { lazyRouteComponent } from '@tanstack/react-router'
import type { learnExperimentIds } from './ids'

const experiments = {
  'perceptron-threshold': lazyRouteComponent(
    () => import('./perceptron-controls'),
  ),
  'stream-pressure': lazyRouteComponent(() => import('./stream-lab')),
  'velocity-launch': lazyRouteComponent(() => import('./velocity-lab')),
  'retrieval-depth': lazyRouteComponent(() => import('./retrieval-lab')),
  'activation-curves': lazyRouteComponent(() => import('./activation-lab')),
  'forward-pass': lazyRouteComponent(() => import('./forward-lab')),
  'squared-error': lazyRouteComponent(() => import('./loss-lab')),
  'gradient-steps': lazyRouteComponent(() => import('./gradient-lab')),
  'backward-pass': lazyRouteComponent(() => import('./backprop-lab')),
  'training-run': lazyRouteComponent(() => import('./generalization-lab')),
  'network-capstone': lazyRouteComponent(
    () => import('./network-capstone-lab'),
  ),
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
