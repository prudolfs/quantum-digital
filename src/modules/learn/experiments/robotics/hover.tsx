import { useHydrated } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { LabRange } from '../lab'
import { Playback, usePlayback } from '../playback'
import { arrow, label, gold, mint, violet, muted, line } from '../stage'
import { Quad } from './quad'
import { brakeThrust, flight, rest, gravity, massWithCamera } from './models'

type Trial = {
  camera: boolean
  thrust: number
  initial: typeof rest
  mode: 'release' | 'balance' | 'brake' | 'hold'
}
const opening: Trial = {
  camera: false,
  thrust: gravity,
  initial: rest,
  mode: 'release',
}
function signed(value: number, precision = 2) {
  const magnitude = Math.abs(value).toFixed(precision)
  return Number(magnitude) === 0
    ? magnitude
    : (value > 0 ? '+' : '−') + magnitude
}

export function HoverLab() {
  const hydrated = useHydrated()
  const clock = usePlayback(1)
  const [trial, set] = useState(opening)
  const { camera, thrust, initial, mode } = trial
  const mass = camera ? massWithCamera : 1
  const weight = mass * gravity
  const motion = flight(initial, mass, thrust, clock.time)
  const stopped = Math.abs(motion.speed) < 1e-8
  const balanced = Math.abs(thrust - weight) < 1e-8
  const offset = Math.max(-1, Math.min(1, motion.height))
  const y = 160 - 72 * offset
  const origin = y + 72 * motion.height
  const status = stopped
    ? balanced
      ? 'Hover'
      : clock.time === 1
        ? 'Stopped'
        : 'At rest'
    : motion.speed < 0
      ? 'Sinking'
      : 'Climbing'
  const canHold = mode === 'brake' && clock.time === 1
  function run(next: typeof trial) {
    set(next)
    clock.restart()
  }
  return (
    <div ref={clock.ref} className="learn-figure learn-demo learn-stage">
      <h3 className="learn-figure-heading">Hold a hover</h3>
      <p className="learn-lab-message">
        Add the camera. After one second, match the weight without stopping the
        craft. Then brake.
      </p>
      <div className="learn-launch">
        <svg
          viewBox="0 0 560 320"
          role="img"
          aria-label={`Thrust ${thrust.toFixed(3)} N upward, weight ${weight.toFixed(3)} N downward. ${status}.`}
        >
          {Array.from({ length: 11 }, (_, i) => i - 5).map((m) => {
            const row = origin - 72 * m
            return (
              <g key={m}>
                {line(
                  10,
                  row,
                  550,
                  row,
                  m === 0 ? violet : 'var(--color-border)',
                  m === 0 ? 2 : 1,
                  true,
                )}
                {label(40, row, m + ' m')}
              </g>
            )
          })}
          <g transform={`translate(278 ${y}) scale(.94)`}>
            <Quad camera={camera} time={clock.time} />
          </g>
          {arrow(110, 160, 0, -thrust * 7, mint)}
          {arrow(110, 160, 0, weight * 7, gold)}
          {label(110, 23, 'Lift', mint)}
          {label(110, 295, 'Weight', gold)}
          {line(460, 160, 520, 160, muted, 2)}
          {arrow(490, 160, 0, -motion.speed * 58, violet)}
          {label(490, 23, 'Velocity', violet)}
          {label(490, 295, status, violet)}
        </svg>
      </div>
      <div className="learn-motion-stats">
        <span>
          Weight<strong>{weight.toFixed(3)} N</strong>
        </span>
        <span>
          Height<strong>{signed(motion.height)} m</strong>
        </span>
        <span>
          Velocity<strong>{signed(motion.speed, 3)} m/s</strong>
        </span>
      </div>
      <LabRange
        label="Thrust (N)"
        min={Math.min(gravity, thrust)}
        max={Math.max(gravity * massWithCamera, thrust)}
        disabled={mode === 'brake'}
        step={0.001}
        value={thrust}
        onChange={(value) => {
          set({ ...opening, camera, thrust: value })
          clock.seek(1)
        }}
      />
      <fieldset
        disabled={!hydrated}
        aria-label="Hover controls"
        className="learn-lab-choices robotics-actions"
      >
        <Button
          size="sm"
          variant={camera ? 'outline' : 'default'}
          onClick={() =>
            run({
              ...opening,
              camera: !camera,
              thrust: mode === 'brake' ? weight : thrust,
            })
          }
        >
          {camera ? 'Remove camera' : 'Add camera'}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => run({ ...opening, camera, thrust: weight })}
        >
          Hover from rest
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!canHold && (mode !== 'release' || stopped || balanced)}
          onClick={() =>
            run({
              camera,
              thrust: weight,
              initial: canHold ? { height: motion.height, speed: 0 } : motion,
              mode: canHold ? 'hold' : 'balance',
            })
          }
        >
          Match weight
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={mode === 'brake' || stopped}
          onClick={() =>
            run({
              camera,
              thrust: brakeThrust(mass, motion.speed),
              initial: motion,
              mode: 'brake',
            })
          }
        >
          Brake
        </Button>
      </fieldset>
      <Playback clock={clock} reset={() => set(opening)} />
      <p className="robotics-result" role="status">
        {mode === 'brake'
          ? 'Braking cancels velocity in one second. Choose Match weight at the stop to hold this height.'
          : mode === 'balance'
            ? 'Zero net force keeps the velocity you had. Watch the height keep changing.'
            : balanced
              ? 'Lift equals weight. Starting from rest, the craft stays at the same height.'
              : thrust < weight
                ? 'Weight exceeds lift. The craft gains downward speed throughout the second.'
                : 'Lift exceeds weight. The craft gains upward speed throughout the second.'}
      </p>
    </div>
  )
}
