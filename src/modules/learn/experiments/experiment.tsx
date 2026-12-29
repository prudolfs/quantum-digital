import {
  Component,
  createRef,
  lazy,
  Suspense,
  useLayoutEffect,
  type ComponentType,
} from 'react'
import { Button } from '@/components/ui/button'
import type { learnExperimentIds } from './ids'

const experiments = {
  'drone-waypoints': () =>
    import('./robotics/mission-labs').then((m) => ({ default: m.Waypoints })),
  'camera-coverage': () =>
    import('./robotics/mission-labs').then((m) => ({ default: m.Coverage })),
  'return-energy': () =>
    import('./robotics/mission-labs').then((m) => ({ default: m.Energy })),
  'return-headwind': () =>
    import('./robotics/mission-labs').then((m) => ({ default: m.Wind })),
  'inspection-log': () =>
    import('./robotics/mission-labs').then((m) => ({ default: m.Log })),

  'quadcopter-tilt': () =>
    import('./robotics/flight-labs').then((m) => ({ default: m.Tilt })),
  'quadcopter-yaw': () =>
    import('./robotics/flight-labs').then((m) => ({ default: m.Yaw })),
  'rotor-mixing': () =>
    import('./robotics/flight-labs').then((m) => ({ default: m.Mixer })),
  'flight-control': () =>
    import('./robotics/flight-labs').then((m) => ({ default: m.Loops })),
  'horizon-drift': () =>
    import('./robotics/flight-labs').then((m) => ({ default: m.Horizon })),

  'lidar-scan': () =>
    import('./robotics/navigation-labs').then((m) => ({ default: m.Lidar })),
  'stereo-depth': () =>
    import('./robotics/navigation-labs').then((m) => ({ default: m.Stereo })),
  'loop-closure': () =>
    import('./robotics/navigation-labs').then((m) => ({ default: m.Closure })),
  'false-match': () =>
    import('./robotics/navigation-labs').then((m) => ({ default: m.Aliases })),
  costmap: () =>
    import('./robotics/navigation-labs').then((m) => ({
      default: m.Clearance,
    })),
  'path-tracking': () =>
    import('./robotics/navigation-labs').then((m) => ({ default: m.Pursuit })),

  'differential-drive': () =>
    import('./robotics/mobile-labs').then((m) => ({ default: m.Arc })),
  'sensor-frames': () =>
    import('./robotics/mobile-labs').then((m) => ({ default: m.Frames })),
  'wheel-odometry': () =>
    import('./robotics/mobile-labs').then((m) => ({ default: m.Odometry })),
  'sensor-timing': () =>
    import('./robotics/mobile-labs').then((m) => ({ default: m.Delay })),
  'heading-fusion': () =>
    import('./robotics/mobile-labs').then((m) => ({ default: m.Fusion })),
  'wheel-slip': () =>
    import('./robotics/mobile-labs').then((m) => ({ default: m.Slip })),

  'motor-switch': () =>
    import('./robotics/motor-drive').then((m) => ({ default: m.Flyback })),
  'motor-bridge': () =>
    import('./robotics/motor-drive').then((m) => ({ default: m.Bridge })),
  'motor-pwm': () =>
    import('./robotics/motor-drive').then((m) => ({ default: m.Pwm })),
  'motor-gearing': () =>
    import('./robotics/motor-drive').then((m) => ({ default: m.Hill })),
  'wheel-encoder': () =>
    import('./robotics/motor-drive').then((m) => ({ default: m.Encoder })),
  'wheel-feedback': () =>
    import('./robotics/feedback').then((m) => ({ default: m.SpeedControl })),
  'motor-windup': () =>
    import('./robotics/feedback').then((m) => ({ default: m.Windup })),

  'led-circuit': () =>
    import('./robotics/bench').then((m) => ({ default: m.Led })),
  'measuring-current': () =>
    import('./robotics/bench').then((m) => ({ default: m.Meter })),
  'voltage-divider': () =>
    import('./robotics/bench').then((m) => ({ default: m.Probe })),
  'divider-load': () =>
    import('./robotics/bench').then((m) => ({ default: m.Load })),
  'capacitor-pulse': () =>
    import('./robotics/signals').then((m) => ({ default: m.BufferLab })),
  'button-bounce': () =>
    import('./robotics/signals').then((m) => ({ default: m.Bounce })),
  'light-sensor': () =>
    import('./robotics/signals').then((m) => ({ default: m.Light })),

  'rover-power': () =>
    import('./robotics/rover').then((m) => ({ default: m.RoverLab })),
  'quadcopter-hover': () =>
    import('./robotics/hover').then((m) => ({ default: m.HoverLab })),
  'batch-tail': () =>
    import('./learning-comparisons').then((m) => ({ default: m.Batches })),
  'softmax-offset': () =>
    import('./learning-comparisons').then((m) => ({ default: m.Softmax })),
  'relu-knots': () =>
    import('./learning-comparisons').then((m) => ({ default: m.Hinges })),
  'residual-path': () =>
    import('./learning-comparisons').then((m) => ({ default: m.Shortcut })),
  'pool-dimensions': () =>
    import('./learning-comparisons').then((m) => ({ default: m.Pooling })),
  'store-selectors': () =>
    import('./software/browser-examples').then((m) => ({
      default: m.Selectors,
    })),
  'worker-bins': () =>
    import('./software/browser-examples').then((m) => ({
      default: m.Histogram,
    })),
  'timer-drift': () =>
    import('./software/browser-examples').then((m) => ({
      default: m.Countdown,
    })),
  'search-delay': () =>
    import('./software/browser-examples').then((m) => ({
      default: m.Debounce,
    })),
  'drag-limits': () =>
    import('./software/browser-examples').then((m) => ({ default: m.Gesture })),
  'text-scale': () =>
    import('./software/browser-examples').then((m) => ({
      default: m.TextScale,
    })),
  'atomic-write': () =>
    import('./software/service-examples').then((m) => ({ default: m.Atomic })),
  'upload-budget': () =>
    import('./software/service-examples').then((m) => ({ default: m.Upload })),
  'cursor-page': () =>
    import('./software/service-examples').then((m) => ({ default: m.Cursor })),
  'cache-window': () =>
    import('./software/service-examples').then((m) => ({
      default: m.Freshness,
    })),
  'rank-fusion': () =>
    import('./software/agent-examples').then((m) => ({ default: m.Fusion })),
  'citation-span': () =>
    import('./software/agent-examples').then((m) => ({ default: m.Citation })),
  'batch-admission': () =>
    import('./software/agent-examples').then((m) => ({ default: m.Admission })),
  'prompt-window': () =>
    import('./software/agent-examples').then((m) => ({ default: m.Window })),
  'trace-fields': () =>
    import('./software/agent-examples').then((m) => ({ default: m.Redaction })),
  'recognizing-handwritten-digits': () =>
    import('./ml-labs').then((m) => ({ default: m.Mask })),
  'digit-classifier-backpropagation': () =>
    import('./ml-labs').then((m) => ({ default: m.Difference })),
  'improving-learning': () =>
    import('./ml-labs').then((m) => ({ default: m.Penalty })),
  'universal-approximation': () =>
    import('./ml-labs').then((m) => ({ default: m.Bumps })),
  'training-deep-networks': () =>
    import('./ml-labs').then((m) => ({ default: m.Depth })),
  'convolutional-networks': () =>
    import('./ml-labs').then((m) => ({ default: m.Kernel })),
  'react-components-and-state': () =>
    import('./software/react').then((m) => ({ default: m.Identity })),
  'react-state-and-reducers': () =>
    import('./software/react').then((m) => ({ default: m.Reducer })),
  'react-forms-and-validation': () =>
    import('./software/react').then((m) => ({ default: m.Forms })),
  'react-effects-and-server-state': () =>
    import('./software/react').then((m) => ({ default: m.Effects })),
  'react-rendering-performance': () =>
    import('./software/react').then((m) => ({ default: m.Virtual })),
  'react-routing-and-ssr': () =>
    import('./software/react').then((m) => ({ default: m.Hydration })),
  'react-feature-boundaries': () =>
    import('./software/react').then((m) => ({ default: m.Fake })),
  'react-browser-integrations': () =>
    import('./software/react').then((m) => ({ default: m.Subscriptions })),
  'react-browser-patterns': () =>
    import('./software/react').then((m) => ({ default: m.Paging })),
  'react-native-expo-and-native-layout': () =>
    import('./software/react').then((m) => ({ default: m.Layout })),
  'react-native-navigation-and-deep-links': () =>
    import('./software/react').then((m) => ({ default: m.Stack })),
  'react-native-forms-and-state': () =>
    import('./software/react').then((m) => ({ default: m.Draft })),
  'react-native-feature-boundaries': () =>
    import('./software/react').then((m) => ({ default: m.Offline })),
  'react-native-virtualized-list-state': () =>
    import('./software/react').then((m) => ({ default: m.List })),
  'react-native-camera-and-device-apis': () =>
    import('./software/react').then((m) => ({ default: m.Camera })),
  'react-native-notifications-and-background': () =>
    import('./software/react').then((m) => ({ default: m.Notifications })),
  'react-native-testing-and-diagnostics': () =>
    import('./software/react').then((m) => ({ default: m.Diagnostics })),
  'react-native-builds-and-updates': () =>
    import('./software/react').then((m) => ({ default: m.Builds })),
  'node-runtime-and-modules': () =>
    import('./software/backend').then((m) => ({ default: m.Loop })),
  'node-hono-api': () =>
    import('./software/backend').then((m) => ({ default: m.Hono })),
  'node-service-security': () =>
    import('./software/backend').then((m) => ({ default: m.Ownership })),
  'node-databases-and-caching': () =>
    import('./software/backend').then((m) => ({ default: m.Cache })),
  'node-workers-and-processes': () =>
    import('./software/backend').then((m) => ({ default: m.Workers })),
  'node-realtime': () =>
    import('./software/backend').then((m) => ({ default: m.Replay })),
  'node-reliability-and-performance': () =>
    import('./software/backend').then((m) => ({ default: m.Tail })),
  'node-testing-and-deployment': () =>
    import('./software/backend').then((m) => ({ default: m.Shutdown })),
  'python-python-and-uv': () =>
    import('./software/backend').then((m) => ({ default: m.Lock })),
  'python-async-and-concurrency': () =>
    import('./software/backend').then((m) => ({ default: m.Async })),
  'fastapi-service-boundaries': () =>
    import('./software/backend').then((m) => ({ default: m.Catalog })),
  'python-dependencies-and-lifespan': () =>
    import('./software/backend').then((m) => ({ default: m.Lifespan })),
  'python-database-and-caching': () =>
    import('./software/backend').then((m) => ({ default: m.Transactions })),
  'python-service-security': () =>
    import('./software/backend').then((m) => ({ default: m.Permission })),
  'python-streaming-and-realtime': () =>
    import('./software/backend').then((m) => ({ default: m.Subscribers })),
  'python-testing': () =>
    import('./software/backend').then((m) => ({ default: m.Override })),
  'python-deployment': () =>
    import('./software/backend').then((m) => ({ default: m.Drain })),
  'ai-model-boundaries': () =>
    import('./software/ai').then((m) => ({ default: m.Contract })),
  'ai-system-design': () =>
    import('./software/ai').then((m) => ({ default: m.Routing })),
  'ai-grounded-answers': () =>
    import('./software/ai').then((m) => ({ default: m.Evidence })),
  'ai-workflows': () =>
    import('./software/ai').then((m) => ({ default: m.Write })),
  'ai-reliability': () =>
    import('./software/ai').then((m) => ({ default: m.Retry })),
  'ai-delivery': () =>
    import('./software/ai').then((m) => ({ default: m.Delivery })),
  'ai-evaluation': () =>
    import('./software/ai').then((m) => ({ default: m.Evaluation })),
  'ai-operations': () =>
    import('./software/ai').then((m) => ({ default: m.Canary })),
  'langchain-models-and-messages': () =>
    import('./software/ai').then((m) => ({ default: m.Messages })),
  'langchain-runnables-and-output': () =>
    import('./software/ai').then((m) => ({ default: m.Ticket })),
  'langchain-tools-and-agents': () =>
    import('./software/ai').then((m) => ({ default: m.Tool })),
  'langchain-state-and-memory': () =>
    import('./software/ai').then((m) => ({ default: m.Threads })),
  'langchain-durable-approvals': () =>
    import('./software/ai').then((m) => ({ default: m.Approval })),
  'langchain-retrieval-and-rag': () =>
    import('./software/ai').then((m) => ({ default: m.Sources })),
  'langchain-streaming-and-serving': () =>
    import('./software/ai').then((m) => ({ default: m.Stream })),
  'langchain-tests-and-evaluation': () =>
    import('./software/ai').then((m) => ({ default: m.Tests })),
  'langchain-observability-and-deployment': () =>
    import('./software/ai').then((m) => ({ default: m.Spans })),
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

// On direct loads keep the server SVG in place while the Three.js chunk waits.
// Client navigation already prepares the destination before it is committed.
const projections = new Set<keyof typeof experiments>([
  'motion-depth',
  'motion-wire',
  'motion-culling',
  'motion-light',
  'motion-camera',
])

// Only the lab suspends. Capture its rendered size before replacing a failed
// module so a reader below the experiment keeps the same scroll position.
class LabBoundary extends Component<
  { id: keyof typeof experiments },
  { failed: boolean }
> {
  state = { failed: false }
  release?: () => void
  observer?: IntersectionObserver
  nearViewport =
    typeof IntersectionObserver !== 'undefined' &&
    projections.has(this.props.id) &&
    !prepared.has(this.props.id)
      ? new Promise<void>((resolve) => {
          this.release = resolve
        })
      : undefined
  Experiment: ComponentType =
    prepared.get(this.props.id) ??
    lazy<ComponentType>(async () => {
      if (this.nearViewport) await this.nearViewport
      return experiments[this.props.id]()
    })
  frame = createRef<HTMLDivElement>()
  componentDidMount() {
    const frame = this.frame.current
    const release = this.release
    if (!release || !frame) return
    // During streaming the frame can mount before React inserts its SVG.
    // Observe the frame itself so a pending segment cannot bypass deferral.
    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        this.observer?.disconnect()
        release()
      },
      { rootMargin: '480px 0px' },
    )
    this.observer.observe(frame)
  }
  componentWillUnmount() {
    this.observer?.disconnect()
  }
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
  useLayoutEffect(() => {
    // A streamed figure above a deep link can expand after native fragment
    // scrolling. Correct once, before paint, and never follow a reader's scroll.
    if (anchor === 'experiment' || location.hash !== '#' + anchor) return
    const target = document.getElementById(anchor)
    const article = target?.closest('article')
    if (!target || !article) return
    const frames = Array.from(article.querySelectorAll('.learn-experiment'))
    const preceding = frames.slice(0, frames.indexOf(target) + 1)
    const inputs = new AbortController()
    const observer = new ResizeObserver(() => align())
    function stop() {
      inputs.abort()
      observer.disconnect()
    }
    const align = () => {
      if (inputs.signal.aborted) return
      if (location.hash !== '#' + anchor) return stop()
      if (preceding.some((el) => !el.clientHeight)) return
      stop()
      if (target.getBoundingClientRect().top >= window.innerHeight)
        target.scrollIntoView({ behavior: 'instant' })
    }
    for (const event of [
      'pointerdown',
      'wheel',
      'touchstart',
      'keydown',
      'hashchange',
    ])
      window.addEventListener(event, stop, {
        signal: inputs.signal,
        passive: true,
      })
    preceding.forEach((el) => observer.observe(el))
    align()
    return stop
  }, [anchor])
  return (
    <section
      aria-label={
        labels[id] ??
        id.replace(/^motion-/, '').replaceAll('-', ' ') + ' experiment'
      }
      id={anchor}
      data-experiment={id}
      className="learn-experiment"
    >
      <LabBoundary id={id} />
    </section>
  )
}
