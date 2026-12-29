import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { LabRange } from '../lab'
import { usePlayback } from '../playback'
import { useDrag } from '../use-drag'
import {
  gold,
  mint,
  violet,
  muted,
  blue,
  ink,
  line,
  dot,
  label,
  trace,
  series,
} from '../stage'
import { Bench } from './bench'
import { bufferedRail, lightReading, switchSamples } from './electronics'
import { threshold } from './models'

const px = (percent: number) => 76 + 4.5 * percent
const voltageY = (v: number) => 52 + (5 - v) * 200

export function BufferLab() {
  const [pulse, setPulse] = useState(20)
  const [cap, setCap] = useState(100)
  const minimum = cap
    ? bufferedRail(pulse, pulse, cap)
    : bufferedRail(0, pulse, 0)
  const drag = useDrag((x) =>
    setPulse(Math.max(5, Math.min(160, 5 * Math.round((x - 76) / 11.25)))),
  )
  return (
    <Bench
      title="How long can the capacitor help?"
      hint="Drag the end of the pulse. The dashed trace shows the bare rail. Add capacitance and compare the solid trace."
      drag={drag}
      stats={{
        Minimum: minimum.toFixed(3) + ' V',
        'Time constant': (0.4 * cap).toFixed(0) + ' ms',
        Controller: minimum < threshold ? 'Reset' : 'Running',
      }}
      plot={
        <>
          <rect
            x={76}
            y="42"
            width={2.25 * pulse}
            height="189"
            fill={blue}
            opacity=".13"
          />
          {label(155, 20, '2 A pulse', blue)}
          {label(411, 20, '0.2 A idle', muted)}
          {[5, threshold, 4.2].map((v) => (
            <g key={v}>
              {label(
                37,
                voltageY(v),
                v.toFixed(1),
                v === threshold ? gold : muted,
              )}
              {line(
                76,
                voltageY(v),
                526,
                voltageY(v),
                v === threshold ? gold : 'var(--color-border)',
                2,
                true,
              )}
            </g>
          ))}
          <path
            d={`M76 68V212H${px(pulse / 2)}V68H526`}
            fill="none"
            stroke={violet}
            strokeWidth="4"
            strokeDasharray="9 5"
          />
          {cap > 0 &&
            trace(
              series(201, (i) => [
                px(i / 2),
                voltageY(bufferedRail(i, pulse, cap)),
              ]),
              mint,
              4,
            )}
          {line(px(pulse / 2), 40, px(pulse / 2), 232, blue, 2, true)}
          {dot(px(pulse / 2), voltageY(minimum), 9, mint)}
          {[0, 100, 200].map((t) => (
            <g key={t}>{label(Math.min(px(t / 2), 500), 255, t + ' ms')}</g>
          ))}
        </>
      }
      result={
        minimum < threshold
          ? 'The voltage crosses 4.5 V before the pulse ends. The controller resets.'
          : 'The rail stays above the threshold. Try a longer pulse with the same capacitor.'
      }
      reset={() => {
        setPulse(20)
        setCap(100)
      }}
    >
      <LabRange
        label="Pulse length (ms)"
        min={5}
        max={160}
        value={pulse}
        step={5}
        onChange={setPulse}
      />
      <LabRange
        label="Capacitance (mF)"
        min={0}
        max={200}
        value={cap}
        step={10}
        onChange={setCap}
      />
    </Bench>
  )
}

export function Bounce() {
  const [pull, setPull] = useState(true)
  const [wait, setWait] = useState(0)
  const clock = usePlayback(2, 2)
  const frames = switchSamples(pull, wait)
  const ms = Math.round(clock.time * 50)
  const drag = useDrag((x) =>
    clock.seek(Math.max(0, Math.min(100, Math.round((x - 76) / 4.5))) / 50),
  )
  function wave(key: 'raw' | 'accepted', y: number, color: string) {
    return (
      <path
        d={frames
          .map(
            (f, i) =>
              `${i ? 'H' : 'M'}${px(i)}${i ? 'V' : ' '}${y + (f[key] ? 51 : 0)}`,
          )
          .join(' ')}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    )
  }
  return (
    <div ref={clock.ref}>
      <Bench
        title="Count two presses"
        hint="Replay 100 ms in slow motion. Drag the cursor to inspect each edge. Find a stable interval that counts exactly two presses."
        stats={{
          Time: ms + ' ms',
          Input: frames[ms].raw ? 'Low' : 'High',
          Presses: String(frames[ms].count),
        }}
        drag={drag}
        plot={
          <>
            {[0, 1].map((i) => (
              <g key={i}>
                {label(37, 51 + 112 * i, '1')}
                {label(37, 102 + 112 * i, '0')}
                {line(76, 51 + 112 * i, 526, 51 + 112 * i, muted, 1, true)}
                {line(76, 102 + 112 * i, 526, 102 + 112 * i, muted, 1, true)}
              </g>
            ))}
            {label(
              280,
              24,
              pull ? 'Input with pull-up' : 'Floating input',
              violet,
            )}
            {wave('raw', 51, violet)}
            {label(280, 137, 'Accepted state', mint)}
            {wave('accepted', 163, mint)}
            {frames.map((f, i) =>
              f.count > (frames[i - 1]?.count ?? 0) ? (
                <g key={i}>{dot(px(i), 214, 6, gold)}</g>
              ) : null,
            )}
            {line(px(ms), 38, px(ms), 230, blue, 3)}
            {[0, 50, 100].map((t) => (
              <g key={t}>{label(Math.min(px(t), 500), 252, t + ' ms')}</g>
            ))}
          </>
        }
        result={
          !pull
            ? 'The open input has no defined level. The purple trace shows one possible noise pattern.'
            : frames[100].count > 2
              ? 'A bouncing contact sends several falling edges for one push.'
              : frames[100].count === 2
                ? 'Two falling edges survive the filter. Try increasing the delay until one is lost.'
                : 'The gap between presses is too short for the release to register.'
        }
        reset={() => {
          setWait(0)
          setPull(true)
          clock.seek(2)
        }}
      >
        <LabRange
          label="Stable interval (ms)"
          min={0}
          max={20}
          step={1}
          value={wait}
          onChange={(v) => {
            setWait(v)
            clock.seek(2)
          }}
        />
        <LabRange
          label="Time (ms)"
          min={0}
          max={100}
          step={1}
          value={ms}
          onChange={(v) => clock.seek(v / 50)}
        />
        <div className="learn-lab-choices">
          <Button size="sm" onClick={clock.toggle}>
            {clock.playing ? 'Pause' : ms === 100 ? 'Replay' : 'Play'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            aria-pressed={pull}
            onClick={() => {
              setPull(!pull)
              clock.seek(2)
            }}
          >
            {pull ? 'Float input' : 'Add pull-up'}
          </Button>
        </div>
      </Bench>
    </div>
  )
}

const y = (v: number) => 234 - v * 39

export function Light() {
  const [shade, setShade] = useState(50)
  const [reference, setReference] = useState(5)
  const { sensor, volts, code, clipped } = lightReading(shade, reference)
  const drag = useDrag((x) =>
    setShade(Math.max(0, Math.min(100, Math.round((x - 30) / 2)))),
  )
  return (
    <Bench
      title="Shade the light sensor"
      hint="Drag the shade across the sensor. Find two different voltages that produce the same code, then lower the reference."
      drag={drag}
      stats={{
        Sensor: sensor.toFixed(2) + ' kΩ',
        Voltage: volts.toFixed(3) + ' V',
        '3-bit code': code.toString(2).padStart(3, '0') + ' (' + code + ')',
      }}
      plot={
        <>
          <circle cx="130" cy="111" r="72" fill={gold} opacity=".16" />
          <circle
            cx="130"
            cy="111"
            r="54"
            fill={gold}
            stroke={muted}
            strokeWidth="3"
          />
          <path
            d="M109 219V142H96V80H113V142H130V80H147V142H164V80H181V219"
            stroke={ink}
            strokeWidth="6"
            fill="none"
          />
          <rect
            x="30"
            y="23"
            width={shade * 2}
            height="160"
            fill="#13273d"
            opacity=".84"
          />
          {line(30 + shade * 2, 23, 30 + shade * 2, 183, blue, 5)}
          {dot(30 + shade * 2, 103, 10, blue)}
          {label(130, 250, shade + '% shade')}
          {series(8, (i) => (
            <g key={i}>
              <rect
                x="320"
                y={y((reference * (i + 1)) / 8)}
                width="125"
                height={(39 * reference) / 8 - 2}
                rx="3"
                fill={i === code ? mint : muted}
                opacity={i === code ? 1 : 0.24}
              />
            </g>
          ))}
          {label(382, 20, 'ADC bins')}
          {line(270, y(reference), 500, y(reference), gold, 2, true)}
          {label(511, y(reference), reference + ' V', gold)}
          {line(240, y(volts), 441, y(volts), clipped ? gold : violet, 4)}
          {dot(281, y(volts), 8, clipped ? gold : violet)}
          {label(382, 255, '0 V')}
        </>
      }
      reset={() => {
        setShade(50)
        setReference(5)
      }}
      result={
        clipped
          ? 'The input exceeds the reference. The code stays at 111 as voltage rises.'
          : code === 7
            ? 'The top code is already active. The voltage is still below the reference.'
            : 'Only crossing a bin boundary changes the digital code.'
      }
    >
      <LabRange
        label="Shade (%)"
        min={0}
        max={100}
        step={1}
        value={shade}
        onChange={setShade}
      />
      <div className="learn-lab-choices">
        {[5, 3.3].map((v) => (
          <Button
            size="sm"
            key={v}
            aria-pressed={v === reference}
            variant={v === reference ? 'default' : 'outline'}
            onClick={() => setReference(v)}
          >
            {v} V ref
          </Button>
        ))}
      </div>
    </Bench>
  )
}
