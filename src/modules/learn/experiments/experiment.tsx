import {
  Component,
  createRef,
  lazy,
  Suspense,
  type ReactNode,
  type ComponentType,
} from 'react'
import { Button } from '@/components/ui/button'
import type { learnExperimentIds } from './ids'

const experiments = {
  'perceptron-threshold': lazy(() => import('./perceptron-controls')),
  'stream-pressure': lazy(() => import('./stream-lab')),
  'velocity-launch': lazy(() => import('./velocity-lab')),
  'retrieval-depth': lazy(() => import('./retrieval-lab')),
  'activation-curves': lazy(() => import('./activation-lab')),
  'forward-pass': lazy(() => import('./forward-lab')),
  'squared-error': lazy(() => import('./loss-lab')),
  'gradient-steps': lazy(() => import('./gradient-lab')),
  'backward-pass': lazy(() => import('./backprop-lab')),
  'training-run': lazy(() => import('./generalization-lab')),
  'network-capstone': lazy(() => import('./network-capstone-lab')),
} satisfies Record<(typeof learnExperimentIds)[number], ComponentType>

// Only the lab suspends. Capture its rendered size before replacing a failed
// module so a reader below the experiment keeps the same scroll position.
class LabBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  frame = createRef<HTMLDivElement>()
  static getDerivedStateFromError() {
    return { failed: true }
  }
  getSnapshotBeforeUpdate() {
    return this.frame.current?.getBoundingClientRect().height
  }
  componentDidUpdate(
    _props: unknown,
    previous: { failed: boolean },
    height?: number,
  ) {
    if (!previous.failed && this.state.failed && this.frame.current && height) {
      this.frame.current.style.minHeight = height + 'px'
    }
  }
  render() {
    return (
      <div ref={this.frame} className="learn-lab-frame">
        {this.state.failed ? (
          <div className="learn-figure" role="alert">
            <p className="learn-lab-message">
              The experiment couldn’t load. You can keep reading or reload to
              try again.
            </p>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Reload lesson
            </Button>
          </div>
        ) : (
          <Suspense>{this.props.children}</Suspense>
        )}
      </div>
    )
  }
}

export function LessonExperiment({ id }: { id: keyof typeof experiments }) {
  const Experiment = experiments[id]
  return (
    <section
      aria-label={
        id === 'perceptron-threshold'
          ? 'Perceptron threshold experiment'
          : 'Lesson experiment'
      }
      id="experiment"
      className="learn-experiment"
    >
      <LabBoundary>
        <Experiment />
      </LabBoundary>
    </section>
  )
}
