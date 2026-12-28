import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Playback, usePlayback } from './playback'
import { raceAt } from './motion-model'
import { useDrag } from './use-drag'

const duration = 3
const rates = [15, 30, 60, 90]
export default function FrameTimingLab() {
  const clock = usePlayback(duration)
  const [fps, setFps] = useState(30)
  const [stall, setStall] = useState(false)
  const now = raceAt(fps, clock.time, stall)
  const end = raceAt(fps, duration, stall)
  const drag = useDrag((x) =>
    clock.seek(Math.min(duration, Math.max(0, (x - 24) / 176))),
  )
  return (
    <div ref={clock.ref} className="learn-figure learn-demo">
      <h3 data-page-reveal className="learn-figure-heading">
        Can both dots reach the flag together?
      </h3>
      <p data-page-reveal className="learn-lab-message">
        Play the race or drag across the tracks. Try 60 fps, then drop frames
        and watch which dot catches up. The rings mark the predicted finishes.
      </p>
      <div className="learn-race">
        <svg
          viewBox="0 0 576 266"
          {...drag}
          role="img"
          aria-label={`Fixed step: ${Math.round(now.fixed)} px. Elapsed time: ${Math.round(now.elapsed)} px.`}
        >
          <g stroke="var(--color-border)" strokeDasharray="3 5">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <path key={i} d={`M${24 + i * 88} 46V204`} />
            ))}
          </g>
          <path
            d="M376 44V205"
            stroke="var(--color-muted)"
            strokeDasharray="5 4"
            strokeWidth="2"
          />
          <g transform="translate(376 16)" fill="var(--color-white)">
            <path d="M0 0v28" stroke="currentColor" strokeWidth={2} />
            <path d="M0 0h8v8H0zM8 8h8v8H8zM16 0h8v8h-8zM24 8h8v8h-8z" />
          </g>
          {(
            [
              ['2 px / frame', now.fixed, end.fixed, 'var(--learn-amber)'],
              [
                '120 px / second',
                now.elapsed,
                end.elapsed,
                'var(--learn-teal)',
              ],
            ] as const
          ).map(([label, dist, finish, color], i) => {
            const x = 24 + (dist * 528) / 540
            return (
              <g
                key={label}
                transform={`translate(0 ${84 + i * 98})`}
                fill={color}
              >
                <text x="24" y="-32">
                  {label}
                </text>
                <text x="552" y="-32" textAnchor="end">
                  {Math.round(dist)} px
                </text>
                <path
                  d="M24 0H552"
                  stroke="var(--color-border)"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  d={`M24 0H${x}`}
                  stroke={color}
                  strokeWidth="6"
                  strokeLinecap="round"
                  opacity=".65"
                />
                <circle
                  cx={24 + (finish * 528) / 540}
                  r="14"
                  fill="none"
                  stroke={color}
                  strokeWidth="2.5"
                  strokeDasharray="4 4"
                />
                <circle cx={x} r="18" opacity=".15" />
                <circle
                  cx={x}
                  r="10"
                  stroke="var(--learn-technical)"
                  strokeWidth="3"
                />
              </g>
            )
          })}
          <g fill="var(--color-muted)" textAnchor="middle">
            {[0, 180, 360, 540].map((px) => (
              <text
                key={px}
                x={24 + (px * 528) / 540}
                y="244"
                textAnchor={px === 0 ? 'start' : px === 540 ? 'end' : 'middle'}
              >
                {px} px
              </text>
            ))}
          </g>
        </svg>
      </div>
      <div
        className="learn-rate"
        role="group"
        aria-label="Simulated frames per second"
      >
        {rates.map((rate) => (
          <Button
            key={rate}
            size="sm"
            aria-pressed={fps === rate}
            variant={fps === rate ? 'default' : 'outline'}
            onClick={() => setFps(rate)}
          >
            {rate} fps
          </Button>
        ))}
      </div>
      <Button
        className="learn-stall"
        size="sm"
        variant={stall ? 'default' : 'outline'}
        aria-pressed={stall}
        onClick={() => setStall(!stall)}
      >
        Drop frames from 1.0 to 1.4 s
      </Button>
      <div className="learn-motion-stats">
        <span>
          Frames<strong>{now.frames}</strong>
        </span>
        <span>
          Dropped<strong>{now.dropped}</strong>
        </span>
        <span>
          Gap<strong>{Math.round(Math.abs(now.elapsed - now.fixed))} px</strong>
        </span>
      </div>
      <Playback
        clock={clock}
        reset={() => {
          setFps(30)
          setStall(false)
        }}
      />
    </div>
  )
}
