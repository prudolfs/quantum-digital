import { useMemo, useState } from 'react'
import { LabRange } from './lab'
import { Playback, usePlayback } from './playback'
import { useDrag } from './use-drag'
import { flight, flightDuration, ticksPerSecond } from './motion-model'

const teal = 'var(--learn-teal)'
const amber = 'var(--learn-amber)'
function Vector({
  angle,
  length,
  color,
}: {
  angle: number
  length: number
  color: string
}) {
  if (length < 1) return null
  return (
    <g transform={`rotate(${angle})`} fill={color}>
      <path d={`M0 0H${length}`} stroke={color} strokeWidth="3.5" />
      <path transform={`translate(${length} 0)`} d="M3 0 -11 -7 -8 0 -11 7Z" />
    </g>
  )
}

export default function ShipThrustLab() {
  const clock = usePlayback(flightDuration)
  const [angle, setAngle] = useState(-90)
  const [burn, setBurn] = useState(0.5)
  const path = useMemo(() => flight(angle, burn), [angle, burn])
  const tick = Math.round(clock.time * ticksPerSecond)
  const ship = path[tick]
  const speed = Math.hypot(ship.vx, ship.vy)
  function aim(degrees: number) {
    clock.seek(0)
    setAngle(degrees)
  }
  const drag = useDrag(
    (x, y) => aim(Math.round((Math.atan2(y - 160, x - 144) * 180) / Math.PI)),
    'xy',
  )
  return (
    <div ref={clock.ref} className="learn-figure learn-demo">
      <h3 data-page-reveal className="learn-figure-heading">
        Can you cancel the sideways drift?
      </h3>
      <p data-page-reveal className="learn-lab-message">
        Drag the amber handle to aim, then press Play. Amber shows acceleration.
        Teal shows velocity. The ship wraps at the edges.
      </p>
      <div className="learn-launch learn-flight-map">
        <svg
          viewBox="0 0 576 320"
          {...drag}
          role="img"
          aria-label="Projected flight with velocity and acceleration vectors on a wrapping field"
        >
          <g fill="none" stroke="var(--color-muted)" opacity=".55">
            <circle
              cx="144"
              cy="160"
              r="96"
              strokeDasharray="2 6"
              strokeWidth="2"
            />
            <path d="M36 160H252M144 52V268" strokeDasharray="6 6" />
          </g>
          {path.map(
            (p, i) =>
              i % 6 === 0 && (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r={i % ticksPerSecond === 0 ? 5 : 2.4}
                  fill={teal}
                  opacity={i <= tick ? 1 : 0.42}
                />
              ),
          )}
          <g transform={`translate(144 160) rotate(${angle})`}>
            <circle
              cx="96"
              r="12"
              stroke={amber}
              strokeWidth="2"
              fill="var(--learn-technical)"
            />
            <circle cx="96" r="5" fill={amber} />
          </g>
          {[0, ship.x < 288 ? 576 : -576].flatMap((dx) =>
            [0, ship.y < 160 ? 320 : -320].map((dy) => (
              <g
                key={dx + ',' + dy}
                transform={`translate(${ship.x + dx} ${ship.y + dy})`}
              >
                <Vector
                  color={teal}
                  angle={(Math.atan2(ship.vy, ship.vx) * 180) / Math.PI}
                  length={speed * 0.66}
                />
                {ship.thrust && (
                  <Vector color={amber} angle={angle} length={74} />
                )}
                <g transform={`rotate(${angle})`}>
                  {ship.thrust && <path fill={amber} d="M-9 -6 -32 0 -9 6Z" />}
                  <path
                    d="M21 0 -14 -13 -8 0 -14 13Z"
                    stroke="var(--learn-technical)"
                    strokeWidth="2"
                    fill="var(--color-white)"
                  />
                  <path d="M8 0 -6 -4 -6 4Z" fill="var(--learn-technical)" />
                </g>
              </g>
            )),
          )}
        </svg>
      </div>
      <div className="learn-motion-stats">
        <span>
          Horizontal<strong>{Math.round(ship.vx)} px/s</strong>
        </span>
        <span>
          Vertical<strong>{Math.round(ship.vy)} px/s</strong>
        </span>
        <span>
          Thrust<strong>{ship.thrust ? 180 : 0} px/s²</strong>
        </span>
      </div>
      <div className="learn-demo-pair">
        <LabRange
          label="Heading (°)"
          min={-180}
          max={180}
          step={1}
          value={angle}
          onChange={aim}
        />
        <LabRange
          label="Burn (s)"
          min={0}
          max={1}
          step={0.05}
          value={burn}
          onChange={(value) => {
            clock.seek(0)
            setBurn(value)
          }}
        />
      </div>
      <Playback
        clock={clock}
        reset={() => {
          setAngle(-90)
          setBurn(0.5)
        }}
      />
    </div>
  )
}
