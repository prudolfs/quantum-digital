import { Component, createRef, lazy, Suspense, type ComponentType } from 'react'
import { Button } from '@/components/ui/button'
import type { learnExperimentIds } from './ids'

const experiments = {
  'frame-timing': () => import('./frame-timing-lab'),
  'ship-thrust': () => import('./ship-thrust-lab'),
  'perceptron-threshold': () => import('./perceptron-controls'),
  'stream-pressure': () => import('./stream-lab'),
  'velocity-launch': () => import('./velocity-lab'),
  'retrieval-depth': () => import('./retrieval-lab'),
  'activation-curves': () => import('./activation-lab'),
  'forward-pass': () => import('./forward-lab'),
  'squared-error': () => import('./loss-lab'),
  'gradient-steps': () => import('./gradient-lab'),
  'backward-pass': () => import('./backprop-lab'),
  'training-run': () => import('./generalization-lab'),
  'network-capstone': () => import('./network-capstone-lab'),
} satisfies Record<
  (typeof learnExperimentIds)[number],
  () => Promise<{ default: ComponentType }>
>

// Only the lab suspends. Capture its rendered size before replacing a failed
// module so a reader below the experiment keeps the same scroll position.
class LabBoundary extends Component<
  { id: keyof typeof experiments },
  { failed: boolean }
> {
  state = { failed: false }
  Experiment = lazy(experiments[this.props.id])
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
    const Experiment = this.Experiment
    return (
      <div ref={this.frame} className="learn-lab-frame">
        {this.state.failed ? (
          <div className="learn-figure" role="alert">
            <p className="learn-lab-message">
              The experiment couldn’t load. You can keep reading or try again.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                this.Experiment = lazy(experiments[this.props.id])
                this.setState({ failed: false })
              }}
            >
              Retry experiment
            </Button>
          </div>
        ) : (
          <Suspense>
            <Experiment />
          </Suspense>
        )}
      </div>
    )
  }
}

const labels: Partial<Record<keyof typeof experiments, string>> = {
  'perceptron-threshold': 'Perceptron threshold experiment',
  'velocity-launch': 'Velocity launch experiment',
  'frame-timing': 'Frame timing experiment',
  'ship-thrust': 'Ship thrust experiment',
}

export function LessonExperiment({
  id,
  anchor,
}: {
  id: keyof typeof experiments
  anchor: string
}) {
  return (
    <section
      aria-label={labels[id] ?? 'Lesson experiment'}
      id={anchor}
      data-experiment={id}
      className="learn-experiment"
    >
      <LabBoundary id={id} />
    </section>
  )
}
