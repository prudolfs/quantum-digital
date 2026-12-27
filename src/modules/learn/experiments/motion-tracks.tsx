import type { ReactNode } from 'react'
import { motionScale, type MotionFrame } from './motion-model'

const lanes = [
  { title: 'Frame-based', key: 'frameBased' },
  { title: 'Elapsed time', key: 'elapsedTime' },
] as const

export function MotionTracks({
  sample,
  rendererReady = false,
  children,
}: {
  sample: MotionFrame
  rendererReady?: boolean
  children?: ReactNode
}) {
  return (
    <div
      className="learn-motion-tracks"
      data-renderer={rendererReady ? 'pixi' : 'html'}
    >
      <div className="learn-motion-labels">
        {lanes.map(({ title }) => (
          <span key={title}>{title}</span>
        ))}
      </div>
      <div className="learn-motion-display" aria-hidden="true">
        <div className="learn-motion-lanes">
          {lanes.map(({ key }) => {
            const position = (sample[key].position / motionScale) * 100
            return (
              <div className="learn-motion-lane" key={key} data-lane={key}>
                <span className="learn-motion-axis" />
                <span
                  className="learn-motion-trail"
                  style={{ width: `${position}%` }}
                />
                <span
                  className="learn-motion-disc"
                  style={{ left: `${position}%` }}
                />
              </div>
            )
          })}
        </div>
        {children}
      </div>
      <div className="learn-motion-scale" aria-hidden="true">
        <span>0</span>
        <span>80</span>
        <span>160</span>
        <span>240</span>
      </div>
    </div>
  )
}
