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
  ink,
  muted,
  line,
  dot,
  label,
  arrow,
  series,
  trace,
  clamp,
  rad,
  type Point,
} from '../stage'
import { Bench } from './bench'
import {
  advance,
  origin,
  toWorld,
  square,
  tick,
  patchStart,
  patchEnd,
  staleHit,
  headings,
} from './mobile'

function Rover({
  x,
  y,
  heading = 0,
  size = 1,
  color = blue,
  track = 46,
}: {
  x: number
  y: number
  heading?: number
  size?: number
  color?: string
  track?: number
}) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${-heading / rad}) scale(${size})`}
    >
      {line(0, -track / 2, 0, track / 2, muted, 6)}
      <rect
        x="-28"
        y="-19"
        width="56"
        height="38"
        rx="8"
        fill={ink}
        stroke={color}
        strokeWidth="3"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(0 ${(side * track) / 2})`}>
          <rect
            x="-18"
            y="-6"
            width="36"
            height="12"
            rx="4"
            fill={ink}
            stroke={muted}
            strokeWidth="2"
          />
          {series(5, (i) => (
            <g key={i}>{line(i * 6 - 12, -4, i * 6 - 12, 4, muted, 2)}</g>
          ))}
        </g>
      ))}
      <rect x="-20" y="-12" width="11" height="24" rx="3" fill={gold} />
      <path d="M4 -11L19 0 4 11Z" fill={color} />
      {dot(0, 0, 4, mint)}
    </g>
  )
}

function Time({
  clock,
  scale = 1,
}: {
  clock: ReturnType<typeof usePlayback>
  scale?: number
}) {
  return (
    <LabRange
      label="Time (s)"
      min={0}
      max={clock.duration * scale}
      step={tick}
      value={Number((clock.time * scale).toFixed(2))}
      onChange={(v) => clock.seek(v / scale)}
      action={
        <Button size="sm" onClick={clock.toggle}>
          {clock.playing
            ? 'Pause'
            : clock.time === clock.duration
              ? 'Replay'
              : 'Play'}
        </Button>
      }
    />
  )
}

const arcStart = { left: 20, right: 40, width: 40 }
export function Arc() {
  const [drive, set] = useState(arcStart)
  const { left, right, width } = drive
  const clock = usePlayback(4, 4)
  const turn = (right - left) / width
  const speed = (left + right) / 2
  const pose = (t: number) =>
    advance(origin, (left * t) / 100, (right * t) / 100, width / 100)
  const map = (t: number): Point => {
    const p = pose(t)
    return [345 + 68 * p.x, 139 - 68 * p.y]
  }
  const [x, y] = map(clock.time)
  const centerY = turn === 0 ? null : 139 - (68 * speed) / (100 * turn)
  const drag = useDrag((px) => clock.seek(clamp((4 * (px - 190)) / 350, 0, 4)))
  const preset = (l: number, r: number) => {
    set({ ...drive, left: l, right: r })
    clock.restart()
  }
  return (
    <div ref={clock.ref}>
      <Bench
        title="Steer with two wheel speeds"
        hint="Try equal speeds, then reverse one wheel. Drag across the map to scrub four seconds of travel."
        drag={drag}
        stats={{
          Speed: speed + ' cm/s',
          Turn: turn.toFixed(2) + ' rad/s',
          Radius:
            turn === 0
              ? speed === 0
                ? 'Stopped'
                : 'Straight'
              : Math.abs(speed / turn).toFixed(0) + ' cm',
        }}
        plot={
          <>
            {line(176, 18, 176, 260, muted, 1, true)}
            {label(87, 26, 'Left', mint)}
            {label(87, 249, 'Right', gold)}
            <Rover x={87} y={138} size={1.35} track={width + 6} />
            {arrow(87, 69, 1.65 * left, 0, mint)}
            {arrow(87, 205, 1.65 * right, 0, gold)}
            {centerY !== null && speed !== 0 && (
              <>
                {line(345, centerY, 345, 139, violet, 2, true)}
                {line(345, centerY, x, y, violet, 2, true)}
                {dot(345, centerY, 6, violet)}
              </>
            )}
            {trace(
              series(81, (i) => map(i * tick)),
              muted,
              2,
            )}
            {trace(
              series(81, (i) => map((i * clock.time) / 80)),
              mint,
              5,
            )}
            {dot(345, 139, 6, gold)}
            <Rover x={x} y={y} heading={pose(clock.time).heading} size={0.74} />
            {line(475, 248, 543, 248, blue, 3)}
            {label(509, 225, '1 m', blue)}
          </>
        }
        result={
          speed === 0
            ? turn === 0
              ? 'Both wheels are still.'
              : 'Equal and opposite wheel travel turns the chassis around its midpoint.'
            : turn === 0
              ? 'The wheel speeds match. The midpoint travels in a straight line.'
              : 'Purple lines point toward the turn center. Widen the track to slow the turn.'
        }
        reset={() => {
          set(arcStart)
          clock.seek(4)
        }}
      >
        <div className="learn-lab-choices">
          {(['Straight', 'Arc', 'Spin'] as const).map((text, i) => (
            <Button
              size="sm"
              variant="outline"
              key={text}
              onClick={() => preset([30, 20, -30][i], [30, 40, 30][i])}
            >
              {text}
            </Button>
          ))}
        </div>
        <div className="learn-demo-pair">
          <LabRange
            label="Left (cm/s)"
            min={-40}
            max={40}
            step={5}
            value={left}
            onChange={(v) => set({ ...drive, left: v })}
          />
          <LabRange
            label="Right (cm/s)"
            min={-40}
            max={40}
            step={5}
            value={right}
            onChange={(v) => set({ ...drive, right: v })}
          />
        </div>
        <LabRange
          label="Track width (cm)"
          min={30}
          max={60}
          step={5}
          value={width}
          onChange={(v) => set({ ...drive, width: v })}
        />
        <Time clock={clock} />
      </Bench>
    </div>
  )
}

function pair(x: number, y: number) {
  return [x, y].map((n) => Number(n.toFixed(2))).join(', ')
}

export function Frames() {
  const [offset, setOffset] = useState(20)
  const [heading, setHeading] = useState(90)
  const angle = heading * rad
  const chassis = { x: 2, y: 1, heading: angle }
  const range = 1
  const mount = offset / 100
  const hit = toWorld(chassis, range + mount, 0)
  const drag = useDrag(
    (x, y) =>
      setHeading(5 * Math.round(Math.atan2(139 - y, x - 175) / rad / 5)),
    'xy',
  )
  const scale = 88
  return (
    <Bench
      title="Carry a hit into the map"
      hint="Drag around the rover to rotate it. Slide the sensor along its centerline and follow the same one-metre reading."
      drag={drag}
      stats={{
        'Sensor (m)': '1, 0',
        'Body (m)': pair(range + mount, 0),
        'Map (m)': pair(hit.x, hit.y),
      }}
      plot={
        <>
          <circle
            cx="175"
            cy="139"
            r={(1 + mount) * scale}
            stroke={muted}
            fill="none"
            strokeDasharray="4 8"
          />
          {arrow(175, 139, 138, 0, muted)}
          {arrow(175, 139, 0, -122, muted)}
          {label(331, 139, 'x')}
          {label(142, 21, 'y')}
          <Rover x={175} y={139} heading={angle} size={1.15} />
          <g transform={`translate(175 139) rotate(${-heading})`}>
            {line(0, 0, mount * scale, 0, gold, 5)}
            {line(mount * scale, 0, (mount + 1) * scale, 0, mint, 4, true)}
            {dot(mount * scale, 0, 8, gold)}
            {dot((mount + 1) * scale, 0, 10, mint)}
          </g>
          {label(451, 43, 'Rover origin', blue)}
          {label(451, 75, '(2, 1) m')}
          {label(451, 129, 'Mount', gold)}
          {label(451, 161, offset + ' cm')}
          {label(451, 211, 'Range', mint)}
          {label(451, 243, '1 m')}
        </>
      }
      result="Add the mount offset in the body frame, rotate by the heading, then add the map position."
      reset={() => {
        setOffset(20)
        setHeading(90)
      }}
    >
      <LabRange
        label="Mount forward (cm)"
        min={0}
        max={30}
        step={5}
        value={offset}
        onChange={setOffset}
      />
      <LabRange
        label="Heading (°)"
        min={-180}
        max={180}
        step={5}
        value={heading}
        onChange={setHeading}
      />
    </Bench>
  )
}

export function Odometry() {
  return <Square patch={false} />
}
export function Slip() {
  return <Square patch />
}

const world = (x: number, y: number): Point => [86 + 51 * x, 192 - 51 * y]
const plotX = (t: number) => 304 + t * 11.5

function Square({ patch }: { patch: boolean }) {
  const initial = patch ? 25 : 3
  const [error, setError] = useState(initial)
  const clock = usePlayback(10, 10)
  const frames = useMemo(
    () => square(patch ? 0 : error / 100, patch ? error / 100 : 0),
    [error, patch],
  )
  const index = Math.round((clock.time * 2) / tick)
  const { truth, estimate, time } = frames[index]
  const drag = useDrag((x) => clock.seek(clamp((x - 304) / 23, 0, 10)))
  const [tx, ty] = world(truth.x, truth.y)
  const [ex, ey] = world(estimate.x, estimate.y)
  const diff = (truth.heading - estimate.heading) / rad
  const plotY = (deg: number) => (patch ? 59 - deg * 5.6 : 138 - deg * 1.24)
  return (
    <div ref={clock.ref}>
      <Bench
        title={patch ? 'Cross one slippery patch' : 'Drive a square'}
        hint={
          patch
            ? 'The right wheel slips on the second side. Drag along the angle trace to find when the error starts and stops growing.'
            : 'Compare the dashed encoder path with the actual route. Change the right wheel radius, then replay the same commands.'
        }
        drag={drag}
        stats={{
          Time: time.toFixed(2) + ' s',
          Separation:
            Math.hypot(truth.x - estimate.x, truth.y - estimate.y).toFixed(2) +
            ' m',
          'Angle error': Number(diff.toFixed(1)) + '°',
        }}
        plot={
          <>
            {label(142, 20, 'Encoder path', violet)}
            <path
              d="M86 192H188V90H86Z"
              fill="none"
              stroke={violet}
              strokeWidth="4"
              strokeDasharray="7 6"
            />
            {patch && (
              <rect
                x="170"
                y="131"
                width="36"
                height="21"
                fill={gold}
                opacity=".45"
              />
            )}
            {trace(
              frames
                .slice(0, index + 1)
                .map((f) => world(f.truth.x, f.truth.y)),
              mint,
              4,
            )}
            <Rover
              x={ex}
              y={ey}
              heading={estimate.heading}
              color={violet}
              size={0.4}
            />
            <Rover
              x={tx}
              y={ty}
              heading={truth.heading}
              color={mint}
              size={0.52}
            />
            {label(142, 259, 'Actual route', mint)}
            {label(414, 24, 'Angle error', gold)}
            {line(304, plotY(0), 534, plotY(0), muted, 2, true)}
            {label(280, plotY(0), '0°')}
            {patch && (
              <rect
                x={plotX(patchStart)}
                width={plotX(patchEnd) - plotX(patchStart)}
                y="46"
                height="183"
                fill={gold}
                opacity=".22"
              />
            )}
            {trace(
              frames.map((f) => [
                plotX(f.time),
                plotY((f.truth.heading - f.estimate.heading) / rad),
              ]),
              gold,
              3,
            )}
            {line(plotX(time), 46, plotX(time), 230, blue)}
            {dot(plotX(time), plotY(diff), 7, blue)}
            {label(310, 252, '0 s')}
            {label(509, 252, '20 s')}
          </>
        }
        result={
          error === 0
            ? 'Both paths agree. The ideal wheels roll without slipping.'
            : patch
              ? 'The angle error stops growing off the patch. The wrong heading still affects every later move.'
              : 'The radius mismatch affects every side and every turn. Set the error to zero to close the loop.'
        }
        reset={() => {
          setError(initial)
          clock.seek(10)
        }}
      >
        <LabRange
          label={
            patch ? 'Right wheel travel lost (%)' : 'Right radius error (%)'
          }
          min={patch ? 0 : -5}
          max={patch ? 50 : 5}
          step={patch ? 5 : 1}
          value={error}
          onChange={setError}
        />
        <Time clock={clock} scale={2} />
      </Bench>
    </div>
  )
}

const delayX = (value: number) => 24 + value * 80

export function Delay() {
  const [delay, set] = useState(500)
  const [speed, move] = useState(100)
  const [stamped, correct] = useState(false)
  const { captureX, receiptX, wall, late, range } = staleHit(speed / 100, delay)
  const hit = stamped ? wall : late
  const drag = useDrag((px) =>
    set(
      clamp(
        Math.round(
          ((px - delayX(captureX)) * 1000) /
            (80 * Math.max(0.25, speed / 100)) /
            50,
        ) * 50,
        0,
        1000,
      ),
    ),
  )
  return (
    <Bench
      title="Put the wall back in place"
      hint="The sensor reads 3 m at capture. Change the delay, then choose which rover position to use for the map."
      drag={drag}
      stats={{
        Range: range + ' m',
        'Mapped wall': hit.toFixed(2) + ' m',
        Error: (hit - wall).toFixed(2) + ' m',
      }}
      plot={
        <>
          {line(delayX(wall), 41, delayX(wall), 236, muted, 7)}
          {label(delayX(wall), 20, 'Wall · 4 m')}
          {label(108, 29, 'Capture', mint)}
          {line(delayX(captureX), 84, delayX(wall), 84, mint, 4, true)}
          <Rover x={delayX(captureX)} y={84} color={mint} />
          {dot(delayX(wall), 84, 9, mint)}
          {label(105, 241, 'Receipt', blue)}
          <Rover x={delayX(receiptX)} y={181} />
          {line(
            delayX(stamped ? captureX : receiptX),
            181,
            delayX(hit),
            181,
            gold,
            4,
            true,
          )}
          {dot(delayX(hit), 181, 9, gold)}
          {line(delayX(hit), 129, delayX(hit), 222, gold, 3)}
          {label(delayX(hit), 249, hit.toFixed(2) + ' m', gold)}
        </>
      }
      result={
        stamped
          ? 'The stamped pose puts the hit on the wall, even when the message arrives late.'
          : 'Using the later pose shifts the wall by the distance travelled during delivery.'
      }
      reset={() => {
        set(500)
        move(100)
        correct(false)
      }}
    >
      <div className="learn-lab-choices">
        {['Receipt pose', 'Capture pose'].map((name, i) => (
          <Button
            key={name}
            size="sm"
            variant={stamped === !!i ? 'default' : 'outline'}
            aria-pressed={stamped === !!i}
            onClick={() => correct(!!i)}
          >
            {name}
          </Button>
        ))}
      </div>
      <LabRange
        label="Speed (cm/s)"
        min={0}
        max={200}
        step={25}
        value={speed}
        onChange={move}
      />
      <LabRange
        label="Delay (ms)"
        min={0}
        max={1000}
        step={50}
        value={delay}
        onChange={set}
      />
    </Bench>
  )
}

const fusionX = (i: number) => 46 + 47 * i
const fusionY = (deg: number) => 224 - 3.5 * deg

export function Fusion() {
  const [q, setQ] = useState(1)
  const [r, setR] = useState(4)
  const [step, select] = useState(1)
  const frames = headings(q, r)
  const frame = frames[step - 1]
  const drag = useDrag((px) => select(clamp(Math.round((px - 46) / 47), 1, 10)))
  return (
    <Bench
      title="Weight a heading fix"
      hint="Drag to a sample. Change how uncertain the filter thinks each source is. The recorded readings stay fixed."
      drag={drag}
      stats={{
        Prediction: frame.predicted.toFixed(1) + '°',
        Gain: frame.gain.toFixed(2),
        Estimate: frame.estimate.toFixed(2) + '°',
      }}
      plot={
        <>
          {label(67, 21, 'Truth', muted)}
          {label(200, 21, 'Gyro', violet)}
          {label(339, 21, 'Fix', gold)}
          {label(468, 21, 'Fused', mint)}
          {line(
            fusionX(0),
            fusionY(0),
            fusionX(10),
            fusionY(40),
            muted,
            3,
            true,
          )}
          {line(fusionX(0), fusionY(0), fusionX(10), fusionY(50), violet, 3)}
          {trace(
            [
              [fusionX(0), fusionY(0)],
              ...frames.map((f, i): Point => [
                fusionX(i + 1),
                fusionY(f.estimate),
              ]),
            ],
            mint,
            4,
          )}
          {line(fusionX(step), 42, fusionX(step), 231, blue, 2)}
          {frames.map((f, i) => (
            <g key={i}>
              {dot(
                fusionX(i + 1),
                fusionY(f.fix),
                step === i + 1 ? 9 : 5,
                gold,
              )}
            </g>
          ))}
          {dot(fusionX(step), fusionY(frame.estimate), 7, mint)}
          {label(43, 251, '0 s')}
          {label(276, 251, '5 s')}
          {label(508, 251, '10 s')}
          {label(160, 77, 'Fix ' + frame.fix + '°', gold)}
        </>
      }
      result={
        'Prior variance ' +
        frame.prior.toFixed(2) +
        ' °². Move ' +
        (100 * frame.gain).toFixed(0) +
        '% of the way from the prediction toward the fix.'
      }
      reset={() => {
        setQ(1)
        setR(4)
        select(1)
      }}
    >
      <LabRange
        label="Sample (s)"
        min={1}
        max={10}
        step={1}
        value={step}
        onChange={select}
      />
      <div className="learn-demo-pair">
        <LabRange
          label="Gyro step variance (°²)"
          min={0}
          max={9}
          step={1}
          value={q}
          onChange={setQ}
        />
        <LabRange
          label="Fix variance (°²)"
          min={1}
          max={25}
          step={1}
          value={r}
          onChange={setR}
        />
      </div>
    </Bench>
  )
}
