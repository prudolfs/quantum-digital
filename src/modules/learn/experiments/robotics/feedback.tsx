import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { LabRange } from '../lab'
import { usePlayback } from '../playback'
import { useDrag } from '../use-drag'
import {
  mint,
  gold,
  violet,
  blue,
  muted,
  line,
  dot,
  label,
  trace,
  clamp,
  type Point,
} from '../stage'
import { Bench } from './bench'
import { controller, dt, target, loadStart, loadEnd } from './motors'

const x = (t: number) => 64 + 77 * t
const y = (speed: number) => 165 - speed * 1.25
const commandY = (command: number) => 245 - command * 0.48
const baseline = { p: 1, i: 4, d: 0, load: 20, limit: 75, protect: false }

export function SpeedControl() {
  return <Feedback windup={false} />
}
export function Windup() {
  return <Feedback windup />
}

function Feedback({ windup }: { windup: boolean }) {
  const clock = usePlayback(6, 3.5)
  const [settings, set] = useState(baseline)
  const { p, i, d, load, limit, protect } = settings
  const samples = useMemo(
    () =>
      controller(p, i, d, windup ? 35 : load, windup ? limit : 100, protect),
    [p, i, d, load, windup, limit, protect],
  )
  const comparison = useMemo(
    () => (windup ? controller(1, 4, 0, 35, limit, !protect) : null),
    [windup, limit, protect],
  )
  const drag = useDrag((px) =>
    clock.seek(clamp(Math.round((px - 64) / 77 / dt) * dt, 0, 6)),
  )
  const current = samples[Math.round(clock.time / dt)]
  const speedLine = (frames: typeof samples) =>
    frames.map((s): Point => [x(s.t), y(s.speed)])
  return (
    <div ref={clock.ref}>
      <Bench
        title={windup ? 'Release a saturated motor' : 'Tune the speed loop'}
        hint={
          windup
            ? 'Toggle protection. Compare both speed traces after the load leaves at 3 s. The solid line is your selection.'
            : 'Adjust one gain at a time. Drag across the traces to inspect the wheel and command at the same instant.'
        }
        drag={drag}
        stats={{
          Speed: current.speed.toFixed(1) + ' rpm',
          Command: current.command.toFixed(1) + '%',
          [windup ? 'I term' : 'Error']: windup
            ? current.integral.toFixed(1) + '%'
            : (target - current.speed).toFixed(1) + ' rpm',
        }}
        plot={
          <>
            <rect
              x={x(loadStart)}
              y="37"
              width={x(loadEnd) - x(loadStart)}
              height="208"
              fill={blue}
              opacity=".13"
            />
            {label(212, 18, 'Load', blue)}
            {label(412, 18, 'Speed (rpm)', mint)}
            {[0, 60, 100].map((v) => (
              <g key={v}>
                {label(31, y(v), String(v), v === 60 ? gold : muted)}
                {line(64, y(v), 526, y(v), v === 60 ? gold : muted, 1.5, true)}
              </g>
            ))}
            {comparison && (
              <polyline
                points={speedLine(comparison).join(' ')}
                stroke={violet}
                strokeWidth="4"
                strokeDasharray="7 6"
                fill="none"
              />
            )}
            {trace(speedLine(samples), mint, 3)}
            {label(279, 183, 'Command (%)', violet)}
            {label(31, 197, '100')}
            {label(31, 244, '0')}
            {line(64, 245, 526, 245, muted)}
            {windup &&
              line(64, commandY(limit), 526, commandY(limit), gold, 2, true)}
            {trace(
              samples.map((s) => [x(s.t), commandY(s.command)]),
              violet,
              3,
            )}
            {line(x(current.t), 35, x(current.t), 246, blue, 2)}
            {dot(x(current.t), y(current.speed), 6, mint)}
            {dot(x(current.t), commandY(current.command), 6, violet)}
            {[0, 1, 3, 6].map((t) => (
              <g key={t}>{label(x(t), 264, t + ' s')}</g>
            ))}
          </>
        }
        result={
          windup
            ? protect
              ? 'The controller blocks further accumulation when error pushes into the limit.'
              : 'The integral keeps growing at the ceiling. Stored error keeps the command high after release.'
            : i === 0
              ? 'Without integral action, a constant load can leave a steady speed error.'
              : 'The shaded interval adds load. Compare the fall at 1 s with the rebound at 3 s.'
        }
        reset={() => {
          set(baseline)
          clock.seek(3.5)
        }}
      >
        {windup ? (
          <>
            <LabRange
              label="Command limit (%)"
              value={limit}
              min={65}
              max={90}
              step={5}
              onChange={(v) => set({ ...settings, limit: v })}
            />
            <div className="learn-lab-choices">
              {['Unprotected', 'Protected'].map((name, index) => (
                <Button
                  size="sm"
                  key={name}
                  aria-pressed={protect === !!index}
                  variant={protect === !!index ? 'default' : 'outline'}
                  onClick={() => set({ ...settings, protect: !!index })}
                >
                  {name}
                </Button>
              ))}
            </div>
          </>
        ) : (
          <div className="learn-demo-pair">
            <LabRange
              label="P gain"
              min={0}
              max={12}
              value={p}
              step={0.5}
              onChange={(v) => set({ ...settings, p: v })}
            />
            <LabRange
              label="I gain"
              min={0}
              max={12}
              value={i}
              step={1}
              onChange={(v) => set({ ...settings, i: v })}
            />
            <LabRange
              label="D gain"
              min={0}
              max={0.2}
              value={d}
              step={0.01}
              onChange={(v) => set({ ...settings, d: v })}
            />
            <LabRange
              label="Load step"
              min={0}
              max={35}
              value={load}
              step={5}
              onChange={(v) => set({ ...settings, load: v })}
            />
          </div>
        )}
        <LabRange
          label="Time (s)"
          value={Number(current.t.toFixed(2))}
          min={0}
          max={6}
          step={dt}
          onChange={clock.seek}
          action={
            <Button size="sm" onClick={clock.toggle}>
              {clock.playing ? 'Pause' : clock.time === 6 ? 'Replay' : 'Play'}
            </Button>
          }
        />
      </Bench>
    </div>
  )
}
