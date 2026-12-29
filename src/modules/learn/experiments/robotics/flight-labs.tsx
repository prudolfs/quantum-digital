import { useMemo, useState } from 'react'
import { LabRange } from '../lab'
import { usePlayback } from '../playback'
import { useDrag } from '../use-drag'
import {
  mint,
  gold,
  blue,
  violet,
  ink,
  muted,
  arrow,
  line,
  dot,
  label,
  grip,
  series,
  trace,
  clamp,
  rad,
  type Point,
} from '../stage'
import { Bench } from './bench'
import { Choices, Time } from './controls'
import { Quad } from './quad'
import {
  axes,
  cascade,
  direction,
  dt,
  horizon,
  mix,
  rotors,
  tilt,
} from './flight'

export function Tilt() {
  const [pitch, setPitch] = useState(30)
  const [mode, setMode] = useState(0)
  const clock = usePlayback(1, 1)
  const { forward, up, thrust, z } = tilt(pitch, !!mode, clock.time)
  const map = (t: number): Point => {
    const pose = tilt(pitch, !!mode, t)
    return [281 + 47 * pose.x, 111 - 47 * pose.z]
  }
  const [x, y] = map(clock.time)
  const drag = useDrag((px) => {
    const ratio = clamp((px - 110) / 98.1, 0, 1)
    setPitch(
      Math.min(
        45,
        Math.round((mode ? Math.atan(ratio) : Math.asin(ratio)) / rad),
      ),
    )
  })
  return (
    <div ref={clock.ref}>
      <Bench
        title="Split the thrust"
        hint="Drag the gold tip to tilt the craft. Replay one second from rest, then restore vertical thrust."
        drag={drag}
        stats={{
          Thrust: thrust.toFixed(2) + ' N',
          Up: up.toFixed(2) + ' N',
          Height: z.toFixed(2) + ' m',
        }}
        reset={() => {
          setPitch(30)
          setMode(0)
          clock.seek(1)
        }}
        result={
          !pitch
            ? 'Level thrust balances weight. There is no horizontal acceleration.'
            : mode
              ? 'The upward component matches weight again. The craft still accelerates forward.'
              : 'Some thrust now points forward. The vertical component falls below the weight.'
        }
        plot={
          <>
            {line(244, 16, 244, 262, muted, 1, true)}
            {label(120, 25, 'Thrust', gold)}
            {label(395, 25, 'Flight path', mint)}
            <g transform={`translate(110 169) rotate(${pitch}) scale(.55)`}>
              <Quad time={clock.time} camera={false} />
            </g>
            {arrow(110, 169, 0, -10 * up, mint)}
            {arrow(110, 169 - 10 * up, 10 * forward, 0, blue)}
            {arrow(110, 169, 10 * forward, -10 * up, gold)}
            {grip(110 + 10 * forward, 169 - 10 * up, gold)}
            {label(120, 251, forward.toFixed(3) + ' N fwd', blue)}
            {line(261, 111, 541, 111, muted, 2, true)}
            {trace(
              series(41, (i) => map(i / 40)),
              muted,
              2,
            )}
            {trace(
              series(41, (i) => map((clock.time * i) / 40)),
              mint,
              4,
            )}
            {dot(281, 111, 5, gold)}
            <g transform={`translate(${x} ${y}) rotate(${pitch}) scale(.24)`}>
              <Quad time={clock.time} camera={false} />
            </g>
            {label(396, 251, z.toFixed(2) + ' m', mint)}
          </>
        }
      >
        <LabRange
          label="Tilt (°)"
          min={0}
          max={45}
          step={1}
          value={pitch}
          onChange={setPitch}
        />
        <Time clock={clock} />
        <Choices
          names={['Fixed', 'Hold height']}
          value={mode}
          choose={setMode}
        />
      </Bench>
    </div>
  )
}

function Airframe({ forces }: { forces?: ReturnType<typeof mix>['motors'] }) {
  return (
    <>
      {rotors.map(({ right, front, spin }, i) => {
        const motor = forces?.[i]
        const color = motor?.clipped ? gold : spin > 0 ? blue : mint
        return (
          <g key={i}>
            {line(0, 0, right * 60, -front * 60, ink, 17)}
            {line(0, 0, right * 60, -front * 60, muted, 5)}
            <g transform={`translate(${right * 60} ${-front * 60})`}>
              <circle r="39" fill={ink} stroke={muted} strokeWidth="2" />
              <circle
                r={motor ? 10 + motor.force * 7 : 34}
                fill={color}
                fillOpacity=".24"
                stroke={color}
                strokeWidth="2"
              />
              <g transform={`scale(${spin} 1)`} fill={color}>
                <path
                  d="M-26 -32 A41 41 0 0 1 36 -20"
                  stroke={color}
                  fill="none"
                  strokeWidth="4"
                />
                <path d="M24 -19 L43 -7 L41 -30 Z" />
              </g>
              {motor ? (
                label(0, 1, spin > 0 ? 'CW' : 'CCW', color)
              ) : (
                <path d="M-27 4 Q-23 -9 0 -4 L27 -4 Q23 9 0 4Z" fill={color} />
              )}
            </g>
          </g>
        )
      })}
      <rect
        x="-24"
        y="-35"
        width="48"
        height="70"
        rx="11"
        fill={ink}
        stroke={blue}
        strokeWidth="3"
      />
      <path d="M0 -28 L16 -3 L0 -10 L-16 -3 Z" fill={gold} />
      {line(-10, 14, 10, 14, muted, 6)}
    </>
  )
}

const signed = (n: number) => (Math.abs(n) < 0.001 ? 0 : n).toFixed(2) + ' m'
export function Yaw() {
  const [yaw, turn] = useState(90)
  const [frame, setFrame] = useState(0)
  const { east, north } = direction(yaw, !frame)
  const drag = useDrag(
    (x, y) => turn(15 * Math.round(Math.atan2(x - 130, 139 - y) / rad / 15)),
    'xy',
  )

  return (
    <Bench
      title="Which way is forward?"
      hint="Drag around the craft to change heading. Compare a one-metre command in body and map coordinates."
      drag={drag}
      reset={() => {
        turn(90)
        setFrame(0)
      }}
      stats={{ Yaw: yaw + '°', East: signed(east), North: signed(north) }}
      result={
        frame
          ? 'Map north stays fixed as the nose turns. The craft may need to travel sideways.'
          : 'Body forward follows the gold nose. The blue grid stays fixed to the greenhouse.'
      }
      plot={
        <>
          <g transform={`translate(130 139) rotate(${yaw}) scale(.9)`}>
            <Airframe />
          </g>
          {line(265, 15, 265, 263, muted, 1, true)}
          {series(7, (i) => (
            <g key={i} opacity=".35">
              {line(314 + i * 32, 43, 314 + i * 32, 235, blue, 1)}
              {line(314, 43 + i * 32, 506, 43 + i * 32, blue, 1)}
            </g>
          ))}
          {label(410, 21, 'North', blue)}
          {label(532, 139, 'E', blue)}
          {arrow(410, 139, 96 * east, -96 * north, gold)}
          {dot(410, 139, 6, mint)}
          {label(410, 259, frame ? 'Map north' : 'Body fwd', gold)}
        </>
      }
    >
      <LabRange
        label="Heading (°)"
        min={-180}
        max={180}
        step={15}
        value={yaw}
        onChange={turn}
      />
      <Choices names={['Body', 'Map']} value={frame} choose={setFrame} />
    </Bench>
  )
}

export function Mixer() {
  const [axis, select] = useState(0)
  const [base, setBase] = useState(2.5)
  const [change, setChange] = useState(1)
  const { motors, total, torques, clipped } = mix(axis, base, change)
  const drag = useDrag((px, py) => {
    if (px < 255) return
    const motor = motors[clamp(Math.round((py - 70) / 48), 0, 3)]
    const delta = ((px - 320) / 35 - base) * motor.sign
    setChange(clamp(Math.round(delta * 10) / 10, -2, 2))
  })
  return (
    <Bench
      title="Mix four rotor forces"
      hint="Drag a thrust bar, then switch axes. Raise the base until two motors hit the 4 N limit."
      drag={drag}
      stats={{
        Total: total.toFixed(1) + ' N',
        [axes[axis]]: torques[axis].toFixed(1) + ' N·cm',
        Clipped: clipped + ' / 4',
      }}
      reset={() => {
        select(0)
        setBase(2.5)
        setChange(1)
      }}
      result={
        clipped
          ? 'A pair hit its limit. The requested torque and total thrust cannot both be delivered.'
          : !change
            ? 'All four forces match. The opposing rotor reactions cancel.'
            : axis === 2
              ? 'Diagonal pairs trade force. Opposite spins produce opposite reactions on the body.'
              : 'The stronger pair lifts one edge. Total thrust stays at four times the base.'
      }
      plot={
        <>
          {label(131, 20, 'Front', gold)}
          <g transform="translate(131 142)">
            <Airframe forces={motors} />
          </g>
          {label(406, 22, 'Rotor thrust', muted)}
          {motors.map(({ force, clipped: limited }, i) => {
            const y = 70 + i * 48
            const color = limited ? gold : rotors[i].spin > 0 ? blue : mint
            return (
              <g key={i}>
                {label(285, y, ['FL', 'FR', 'RR', 'RL'][i])}
                {line(320, y, 460, y, muted, 3)}
                {line(320, y, 320 + force * 35, y, color, 12)}
                {line(460, y - 13, 460, y + 13, gold, 3)}
                {label(510, y, force.toFixed(1) + ' N', color)}
              </g>
            )
          })}
        </>
      }
    >
      <Choices names={axes} value={axis} choose={select} />
      <LabRange
        label="Base (N)"
        min={1}
        max={4}
        step={0.5}
        value={base}
        onChange={setBase}
      />
      <LabRange
        label="Pair change (N)"
        min={-2}
        max={2}
        step={0.1}
        value={change}
        onChange={setChange}
      />
    </Bench>
  )
}

const channels = ['Position', 'Speed', 'Pitch', 'Rate']
const units = [' m', ' m/s', '°', '°/s']
const scales = [
  [-0.2, 1.3],
  [-0.65, 1.35],
  [-17, 17],
  [-70, 70],
]
const timeX = (time: number) => 160 + time * 63
function useScrub(clock: ReturnType<typeof usePlayback>) {
  return useDrag((px) =>
    clock.seek(clamp(Math.round(((px - 160) / 63) * 20) / 20, 0, 6)),
  )
}

export function Loops() {
  const [lag, setLag] = useState(50)
  const [channel, select] = useState(3)
  const clock = usePlayback(6, 0.05)
  const samples = useMemo(() => cascade(lag), [lag])
  const sample = samples[Math.round(clock.time / dt)]
  const drag = useScrub(clock)
  const actual = sample.actual[channel],
    target = sample.target[channel]
  const format = (n: number) => n.toFixed(channel < 2 ? 2 : 1) + units[channel]
  const traces = useMemo(
    () =>
      channels.map((name, i) => {
        const [lo, hi] = scales[i]
        const y = (n: number) => 38 + i * 56 + (44 * (hi - n)) / (hi - lo)
        return (
          <g key={name}>
            {line(160, y(0), 538, y(0), muted, 1, true)}
            {(['target', 'actual'] as const).map((key) => (
              <g key={key}>
                {trace(
                  samples.map((s) => [timeX(s.time), y(s[key][i])]),
                  key === 'target' ? gold : mint,
                  3,
                )}
              </g>
            ))}
          </g>
        )
      }),
    [samples],
  )
  return (
    <div ref={clock.ref}>
      <Bench
        title="Follow a one-metre step"
        hint="Drag through all four traces. Pick a row below to read its values at the cursor. Compare the rate at 0.05 s."
        drag={drag}
        stats={{
          Target: format(target),
          Actual: format(actual),
          Error: format(target - actual),
        }}
        result={
          lag > 200
            ? 'The rate keeps changing after the target reverses. Watch the pitch and speed oscillate.'
            : 'Rate changes pitch. Pitch changes acceleration, then speed and finally position.'
        }
        reset={() => {
          setLag(50)
          select(3)
          clock.seek(0.05)
        }}
        plot={
          <>
            {label(251, 17, 'Target', gold)}
            {label(435, 17, 'Actual', mint)}
            <rect
              x="7"
              y={34 + channel * 56}
              width="546"
              height="52"
              rx="8"
              fill={blue}
              opacity=".10"
            />
            {traces}
            {line(timeX(sample.time), 33, timeX(sample.time), 257, blue, 2)}
            {channels.map((name, i) => {
              const [lo, hi] = scales[i]
              return (
                <g key={name}>
                  {label(79, 60 + i * 56, name, i === channel ? blue : muted)}
                  {dot(
                    timeX(sample.time),
                    38 + i * 56 + (44 * (hi - sample.actual[i])) / (hi - lo),
                    5,
                    mint,
                  )}
                </g>
              )
            })}
          </>
        }
      >
        <Time clock={clock} />
        <LabRange
          label="Rate lag (ms)"
          min={50}
          max={350}
          step={50}
          value={lag}
          onChange={setLag}
        />
        <div className="learn-flight-channels">
          <Choices names={channels} value={channel} choose={select} />
        </div>
      </Bench>
    </div>
  )
}

const chartY = (angle: number) => 205 - 11 * angle
const degrees = (n: number) => n.toFixed(2) + '°'
export function Horizon() {
  const [bias, setBias] = useState(0.5)
  const [push, setPush] = useState(0)
  const [weight, setWeight] = useState(1)
  const clock = usePlayback(6, 6)
  const drag = useScrub(clock)
  const samples = useMemo(
    () => horizon(bias, push, weight),
    [bias, push, weight],
  )
  const sample = samples[Math.round(clock.time / dt)]
  const traces = useMemo(
    () =>
      (['apparent', 'gyro', 'fused'] as const).map((key, i) => (
        <g key={key}>
          {trace(
            samples.map((s) => [timeX(s.time), chartY(s[key])]),
            [violet, gold, mint][i],
            3,
          )}
        </g>
      )),
    [samples],
  )

  return (
    <div ref={clock.ref}>
      <Bench
        title="Keep a level horizon"
        hint="The rig stays level. Add a sideways push from 2 to 4 seconds. Drag the cursor to compare three angle estimates."
        drag={drag}
        stats={{
          Gyro: degrees(sample.gyro),
          Accel: degrees(sample.apparent),
          Fused: degrees(sample.fused),
        }}
        reset={() => {
          setBias(0.5)
          setWeight(1)
          setPush(0)
          clock.seek(6)
        }}
        result={
          !weight
            ? 'At zero correction the fused estimate follows the gyro alone.'
            : push
              ? 'The sideways push looks like tilt to the accelerometer. More correction also admits more of that error.'
              : 'The gravity reading pulls the estimate back towards level after each gyro update.'
        }
        plot={
          <>
            {label(77, 42, 'Horizon', muted)}
            <circle
              cx="78"
              cy="139"
              r="63"
              stroke={muted}
              strokeWidth="2"
              fill={ink}
            />
            <g transform={`translate(78 139) rotate(${-sample.fused})`}>
              <path d="M-60 0A60 60 0 0 1 60 0Z" fill={blue} opacity=".24" />
              {line(-60, 0, 60, 0, mint, 4)}
              {[-2, -1, 1, 2].map((n) => (
                <g key={n}>{line(-13, n * 16, 13, n * 16, muted, 2)}</g>
              ))}
            </g>
            {line(23, 139, 133, 139, gold, 2, true)}
            {dot(78, 139, 5, gold)}
            {label(77, 232, 'Level', gold)}
            {push > 0 && (
              <rect
                x={timeX(2)}
                y="45"
                width="126"
                height="165"
                fill={violet}
                opacity=".12"
              />
            )}
            {label(219, 24, 'Gyro', gold)}
            {label(350, 24, 'Accel', violet)}
            {label(483, 24, 'Fused', mint)}
            {line(160, 205, 538, 205, muted, 2, true)}
            {traces}
            {line(timeX(sample.time), 46, timeX(sample.time), 213, blue, 2)}
            {dot(timeX(sample.time), chartY(sample.fused), 6, mint)}
            {[0, 2, 4, 6].map((t) => (
              <g key={t}>{label(timeX(t), 244, t + 's')}</g>
            ))}
          </>
        }
      >
        <Time clock={clock} />
        <LabRange
          label="Gyro bias (°/s)"
          min={0}
          max={1}
          step={0.1}
          value={bias}
          onChange={setBias}
        />
        <LabRange
          label="Correction (%)"
          min={0}
          max={5}
          step={0.5}
          value={weight}
          onChange={setWeight}
        />
        <Choices
          names={['Still', 'Push 2 m/s²']}
          value={push / 2}
          choose={(i) => {
            setPush(i * 2)
            clock.seek(i ? 4 : 6)
          }}
        />
      </Bench>
    </div>
  )
}
