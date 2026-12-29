import { useHydrated } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { LabRange } from '../lab'
import { Playback, usePlayback } from '../playback'
import { gold, mint, violet, muted, dot, label, line } from '../stage'
import { rail, start, settle, threshold } from './models'
import { useDrag } from '../use-drag'

const x = (time: number) => 76 + time * 230
const y = (volts: number) => 218 + (5 - volts) * 96
function path(resistance: number) {
  return `M76 ${y(rail(resistance, 0).voltage)} H${x(start)} V${y(rail(resistance, start).voltage)} H${x(settle)} V${y(rail(resistance, settle).voltage)} H536`
}

export function RoverLab() {
  const hydrated = useHydrated()
  const clock = usePlayback(2)
  const [resistance, set] = useState(0.4)
  const [pinned, pin] = useState<number | null>(null)
  const { time } = clock
  const { current, voltage, low } = rail(resistance, time)
  const resets = rail(resistance, start).low
  const color = low ? gold : mint
  const drag = useDrag((px) =>
    clock.seek(Math.min(2, Math.max(0, (px - 76) / 230))),
  )
  return (
    <div ref={clock.ref} className="learn-figure learn-demo learn-stage">
      <h3 className="learn-figure-heading">Keep the controller awake</h3>
      <p className="learn-lab-message">
        Press Play to start the motors. Pin the trace, then find the highest
        resistance that keeps the rail at or above 4.5 V.
      </p>
      <div className="learn-launch">
        <svg
          {...drag}
          viewBox="0 0 560 378"
          role="img"
          aria-label={`5 V source with ${resistance} ohms in series. Rail at ${voltage.toFixed(2)} V. ${low ? 'Below reset threshold' : 'Power good'}`}
        >
          <image
            href="/learn/models/rover.webp"
            width="320"
            height="200"
            x="-14"
            y="-10"
          />
          <circle cx="181" cy="94" r="13" fill={color} opacity=".35" />
          {dot(181, 94, 6, color)}
          <path
            d="M296 88V52H338l6 -10 12 20 12 -20 12 20 12 -20 6 10H494V83 M494 131V155H296V112"
            fill="none"
            stroke={muted}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M296 88V52H338l6 -10 12 20 12 -20 12 20 12 -20 6 10H494V83"
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeDasharray="9 16"
            strokeDashoffset={
              -100 *
              (0.2 * Math.min(time, start) +
                2 * Math.max(0, Math.min(time, settle) - start) +
                0.6 * Math.max(0, time - settle))
            }
          />
          {line(278, 88, 314, 88, gold, 5)}
          {line(286, 112, 306, 112, gold, 5)}
          {label(296, 137, '5 V', gold)}
          {label(370, 22, resistance.toFixed(2) + ' Ω')}
          {label(488, 22, voltage.toFixed(2) + ' V', color)}
          {dot(494, 52, 6, color)}
          <circle
            cx="494"
            cy="107"
            r="24"
            fill="none"
            stroke={color}
            strokeWidth="3"
          />
          {label(494, 107, 'M', color)}
          {label(
            397,
            105,
            low
              ? 'Reset'
              : time < start
                ? 'Idle'
                : time < settle
                  ? 'Start'
                  : 'Running',
            color,
          )}
          {label(
            141,
            187,
            pinned === null ? 'Rail voltage' : `Pinned ${pinned.toFixed(2)} Ω`,
            pinned === null ? mint : violet,
          )}
          {label(422, 187, 'Reset below 4.5 V', gold)}
          {[5, threshold, 4].map((v) => (
            <g key={v}>
              {label(37, y(v), v.toFixed(1), v === threshold ? gold : muted)}
              {line(
                76,
                y(v),
                536,
                y(v),
                v === threshold ? gold : 'var(--color-border)',
                2,
                true,
              )}
            </g>
          ))}
          {pinned !== null && (
            <path
              d={path(pinned)}
              stroke={violet}
              strokeWidth="4"
              fill="none"
              strokeDasharray="8 6"
            />
          )}
          <path
            d={path(resistance)}
            stroke={mint}
            strokeWidth="4"
            fill="none"
          />
          {line(x(time), 205, x(time), 340, color, 2)}
          {dot(x(time), y(voltage), 8, color)}
          {[0, 1, 2].map((t) => (
            <g key={t}>{label(x(t), 356, t + ' s')}</g>
          ))}
        </svg>
      </div>
      <div className="learn-motion-stats">
        <span>
          Current<strong>{current.toFixed(1)} A</strong>
        </span>
        <span>
          Rail<strong>{voltage.toFixed(2)} V</strong>
        </span>
        <span>
          Minimum<strong>{rail(resistance, start).voltage.toFixed(2)} V</strong>
        </span>
      </div>
      <LabRange
        label="Series resistance (Ω)"
        action={
          <Button
            variant="outline"
            size="sm"
            disabled={!hydrated}
            aria-pressed={pinned !== null}
            onClick={() => pin(pinned === null ? resistance : null)}
          >
            {pinned === null ? 'Pin trace' : 'Clear trace'}
          </Button>
        }
        min={0}
        max={0.6}
        step={0.01}
        value={resistance}
        onChange={(value) => {
          set(value)
          clock.seek(0.8)
        }}
      />
      <Playback
        clock={clock}
        reset={() => {
          set(0.4)
          pin(null)
        }}
      />
      <p role="status" className="robotics-result">
        {resets
          ? 'The startup pulse trips the reset. Reduce resistance to keep more of the 5 V at the controller.'
          : resistance === 0.25
            ? 'Exactly on the line. Another 0.01 Ω would drop the rail below 4.5 V.'
            : 'The controller stays powered. Can you increase resistance and still avoid a reset?'}
      </p>
    </div>
  )
}
