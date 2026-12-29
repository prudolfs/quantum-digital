import { useState } from 'react'
import { LabRange, LabReset } from '../lab'
import { useDrag } from '../use-drag'
import { gravity, flight, massWithCamera, rest } from './models'

// Orthographic projection matching the camera and motor hubs in render-robotics.py.
const hubs = [-1, 1].flatMap((x) =>
  [-1, 1].map((y) => {
    const right = (4 * x * 1.92 + y * 1.27) / Math.sqrt(17)
    const depth = (x * 1.92 - 4 * y * 1.27) / Math.sqrt(17)
    const up = (Math.sqrt(153) * 0.44 - 4 * depth) / 13
    return { x: right * 100, y: -up * 100, spin: x * y }
  }),
)

export function Quad({
  camera,
  time,
  carousel = false,
}: {
  camera: boolean
  time: number
  carousel?: boolean
}) {
  return (
    <g>
      <image
        x="-160"
        y="-100"
        width="320"
        height="200"
        href="/learn/models/quad.webp"
        opacity={camera ? 0 : 1}
      />
      <image
        x="-160"
        y="-100"
        width="320"
        height="200"
        href="/learn/models/quad-camera.webp"
        opacity={camera ? 1 : 0}
      />
      {hubs.map((hub) => (
        <g
          key={hub.x}
          transform={`translate(${hub.x / 2} ${hub.y / 2}) scale(1 0.308)`}
        >
          <circle
            r="50"
            fill="var(--learn-link)"
            fillOpacity=".14"
            stroke="var(--learn-link)"
            strokeWidth="2"
          />
          <g transform={`rotate(${hub.spin * (time * 1080 + 32)})`}>
            <g
              className={carousel ? 'learn-rotor' : undefined}
              style={{
                animationDirection: hub.spin === 1 ? 'normal' : 'reverse',
              }}
            >
              <path
                d="M-49 -1Q-44 -14 0 -4L49 1Q44 14 0 4Z"
                fill="var(--learn-link)"
              />
              <circle r="7" fill="var(--learn-amber)" />
            </g>
          </g>
        </g>
      ))}
    </g>
  )
}

export function HoverScene() {
  const [percent, set] = useState(0)
  const drag = useDrag((x) =>
    set(Math.max(0, Math.min(20, Math.round((x - 80) / 20)))),
  )
  const height = flight(
    rest,
    massWithCamera,
    gravity * (1 + percent / 100),
    1,
  ).height
  return (
    <>
      <div className="learn-scene-heading">
        Lift a 200 g camera
        <output>
          {percent === 20 ? 'Hover' : Math.abs(height).toFixed(2) + ' m ↓'}
        </output>
      </div>
      <div className="learn-scene-plot">
        <svg
          {...drag}
          viewBox="0 0 560 280"
          role="img"
          aria-label="Height after one second with the camera attached. Increase thrust to reach the dashed line."
        >
          <path d="M36 83H524" className="learn-boundary" />
          <g transform={`translate(280 ${83 - 130 * height})`}>
            <Quad camera time={0} carousel />
          </g>
        </svg>
      </div>
      <LabRange
        label="Extra thrust (%)"
        min={0}
        max={20}
        step={1}
        value={percent}
        onChange={set}
        action={<LabReset onReset={() => set(0)} />}
      />
    </>
  )
}
