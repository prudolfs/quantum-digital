import { Component, createRef, lazy, Suspense, type ComponentType } from 'react'
import { Button } from '@/components/ui/button'
import type { learnExperimentIds } from './ids'

const experiments = {
  'motion-parent': () =>
    import('./physics/motion').then((m) => ({ default: m.Parent })),
  'motion-heading': () =>
    import('./physics/motion').then((m) => ({ default: m.Heading })),
  'motion-wave': () =>
    import('./physics/motion').then((m) => ({ default: m.Wave })),
  'motion-paint': () =>
    import('./physics/motion').then((m) => ({ default: m.Paint })),
  'motion-edges': () =>
    import('./physics/motion').then((m) => ({ default: m.Edges })),
  'motion-drag-race': () =>
    import('./physics/motion').then((m) => ({ default: m.DragRace })),
  'motion-throw': () =>
    import('./physics/motion').then((m) => ({ default: m.Throw })),
  'motion-spring': () =>
    import('./physics/dynamics').then((m) => ({ default: m.Spring })),
  'motion-circles': () =>
    import('./physics/dynamics').then((m) => ({ default: m.Circles })),
  'motion-ramp': () =>
    import('./physics/dynamics').then((m) => ({ default: m.Ramp })),
  'motion-billiards': () =>
    import('./physics/dynamics').then((m) => ({ default: m.Billiards })),
  'motion-orbit': () =>
    import('./physics/dynamics').then((m) => ({ default: m.Orbit })),
  'motion-forward': () =>
    import('./physics/dynamics').then((m) => ({ default: m.Forward })),
  'motion-walk': () =>
    import('./physics/dynamics').then((m) => ({ default: m.Walk })),
  'motion-inverse': () =>
    import('./physics/dynamics').then((m) => ({ default: m.Inverse })),
  'motion-depth': () =>
    import('./physics/projection').then((m) => ({ default: m.Depth })),
  'motion-wire': () =>
    import('./physics/projection').then((m) => ({ default: m.Wire })),
  'motion-culling': () =>
    import('./physics/projection').then((m) => ({ default: m.Culling })),
  'motion-light': () =>
    import('./physics/projection').then((m) => ({ default: m.Light })),
  'motion-matrix': () =>
    import('./physics/graphics').then((m) => ({ default: m.Matrix })),
  'motion-distribution': () =>
    import('./physics/graphics').then((m) => ({ default: m.Distribution })),
  'motion-clock': () =>
    import('./physics/graphics').then((m) => ({ default: m.Clock })),
  'motion-silhouette': () =>
    import('./physics/spatial').then((m) => ({ default: m.Silhouette })),
  'motion-steering': () =>
    import('./physics/spatial').then((m) => ({ default: m.Steering })),
  'motion-tiles': () =>
    import('./physics/spatial').then((m) => ({ default: m.Tiles })),
  'motion-search': () =>
    import('./physics/search').then((m) => ({ default: m.Search })),
  'motion-sound': () =>
    import('./physics/spatial').then((m) => ({ default: m.Sound })),
  'motion-tracker': () =>
    import('./physics/spatial').then((m) => ({ default: m.Tracker })),
  'motion-integration': () =>
    import('./physics/integration').then((m) => ({ default: m.Integration })),
  'motion-rope': () =>
    import('./physics/integration').then((m) => ({ default: m.Rope })),
  'motion-camera': () =>
    import('./physics/projection').then((m) => ({ default: m.Camera })),
  'motion-curve': () =>
    import('./physics/drawing').then((m) => ({ default: m.Curve })),
  'motion-texture': () =>
    import('./physics/drawing').then((m) => ({ default: m.Texture })),
  'motion-kernel': () =>
    import('./physics/drawing').then((m) => ({ default: m.Kernel })),
  'motion-twirl': () =>
    import('./physics/drawing').then((m) => ({ default: m.Twirl })),
  'motion-tween': () =>
    import('./physics/drawing').then((m) => ({ default: m.Tween })),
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

// A client-side navigation has no server-rendered figure to hold its space.
// Resolve these modules before the destination is committed. A failed import
// still goes through the individual boundary and can be retried there.
const prepared = new Map<keyof typeof experiments, ComponentType>()
export async function prepareExperiment(id: keyof typeof experiments) {
  if (prepared.has(id)) return
  const module = await experiments[id]()
  prepared.set(id, module.default)
}

// Only the lab suspends. Capture its rendered size before replacing a failed
// module so a reader below the experiment keeps the same scroll position.
class LabBoundary extends Component<
  { id: keyof typeof experiments },
  { failed: boolean }
> {
  state = { failed: false }
  Experiment: ComponentType =
    prepared.get(this.props.id) ??
    lazy<ComponentType>(experiments[this.props.id])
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
                this.Experiment = lazy<ComponentType>(
                  experiments[this.props.id],
                )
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
      aria-label={
        labels[id] ??
        (id.startsWith('motion-')
          ? id.slice(7).replaceAll('-', ' ') + ' experiment'
          : 'Lesson experiment')
      }
      id={anchor}
      data-experiment={id}
      className="learn-experiment"
    >
      <LabBoundary id={id} />
    </section>
  )
}
