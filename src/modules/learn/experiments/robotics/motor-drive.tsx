import { useState } from 'react'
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
} from '../stage'
import { Bench } from './bench'
import {
  bridge,
  climb,
  dutySpeed,
  encoder,
  edgesPerTurn,
  modes,
  windingCurrent,
  type Drive,
} from './motors'

function Wheel({
  angle,
  encoderDisk = false,
}: {
  angle: number
  encoderDisk?: boolean
}) {
  return (
    <g transform={`rotate(${angle})`}>
      <circle r="77" fill={ink} stroke={muted} strokeWidth="13" />
      {series(edgesPerTurn, (i) => (
        <g key={i} transform={`rotate(${(i * 360) / edgesPerTurn})`}>
          {line(0, -73, 0, -84, encoderDisk ? mint : ink, 6)}
        </g>
      ))}
      <circle r="61" fill="none" stroke={blue} strokeWidth="5" />
      {series(6, (i) => (
        <g key={i} transform={`rotate(${i * 60})`}>
          {line(0, 0, 0, -59, i === 0 ? gold : blue, 9)}
        </g>
      ))}
      {dot(0, 0, 16, muted)}
      {dot(0, 0, 7, ink)}
      {dot(0, -61, 8, gold)}
    </g>
  )
}

function Play({ clock }: { clock: ReturnType<typeof usePlayback> }) {
  return (
    <Button size="sm" onClick={clock.toggle}>
      {clock.playing
        ? 'Pause'
        : clock.time === clock.duration
          ? 'Replay'
          : 'Play'}
    </Button>
  )
}

export function Flyback() {
  const clock = usePlayback(5, 1)
  const ms = Number((clock.time * 2 - 2).toFixed(2))
  const on = ms < 0
  const current = windingCurrent(ms)
  const drag = useDrag((x) => clock.seek(clamp((x - 293) / 47, 0, 5)))
  return (
    <div ref={clock.ref}>
      <Bench
        title="Follow the current at switch-off"
        hint="Start at −2 ms. Step to zero and trace the loop that still carries current through the motor."
        drag={drag}
        stats={{
          Gate: on ? 'High' : 'Low',
          Motor: current.toFixed(2) + ' A',
          Diode: on ? '0.00 A' : current.toFixed(2) + ' A',
        }}
        plot={
          <>
            {label(122, 21, '+6 V', gold)}
            {line(122, 42, 122, 163, on ? mint : muted, 4)}
            <path
              d="M122 146H225V42H122"
              fill="none"
              stroke={on ? muted : gold}
              strokeWidth="4"
            />
            {dot(122, 42, 6, gold)}
            {dot(122, 146, 6, blue)}
            <circle
              cx="122"
              cy="95"
              r="28"
              fill={ink}
              stroke={mint}
              strokeWidth="4"
            />
            {label(122, 95, 'M', mint)}
            <g stroke={on ? muted : gold} fill={ink} strokeWidth="4">
              <path d="M206 111H244L225 79Z M206 78H244" />
            </g>
            {line(122, 163, 122, 178, muted, 4)}
            {line(122, 202, 122, 217, muted, 4)}
            {on && line(122, 178, 122, 202, mint, 4)}
            {line(122, 217, 122, 244, muted, 4)}
            {line(96, 243, 148, 243, muted, 4)}
            {line(106, 253, 138, 253, muted, 4)}
            {line(110, 170, 110, 210, violet, 5)}
            {line(25, 190, 110, 190, violet, 3)}
            {label(50, 164, 'Gate', violet)}
            {label(200, 190, on ? 'On' : 'Off', on ? mint : muted)}
            {on ? (
              <>
                {arrow(151, 119, 0, 25, mint)}
                {arrow(151, 201, 0, 35, mint)}
              </>
            ) : (
              <path
                d="M122 127V146H225V42H122V63"
                stroke={gold}
                strokeWidth="5"
                strokeDasharray="6 16"
                strokeDashoffset={-ms * 30}
                fill="none"
                opacity={Math.min(1, current * 2)}
              />
            )}
            {!on && (
              <>
                {arrow(181, 129, 24, 0, gold)}
                {arrow(195, 58, -26, 0, gold)}
              </>
            )}
            {label(408, 23, 'Winding current', mint)}
            {line(293, 218, 528, 218, muted)}
            {line(340, 45, 340, 220, violet, 2, true)}
            {trace(
              series(101, (i) => [
                293 + i * 2.35,
                218 - 78 * windingCurrent(i / 10 - 2),
              ]),
              mint,
              4,
            )}
            {dot(293 + 47 * clock.time, 218 - 78 * current, 8, gold)}
            {label(340, 247, '0 ms')}
            {label(505, 247, '8 ms')}
          </>
        }
        reset={() => clock.seek(1)}
        result={
          on
            ? 'The gate is high. The supply drives the motor through the conducting transistor.'
            : 'The transistor is off. Current returns through the diode and decays in the winding.'
        }
      >
        <LabRange
          label="Time (ms)"
          min={-2}
          max={8}
          step={0.01}
          value={ms}
          onChange={(v) => clock.seek((v + 2) / 2)}
        />
        <div className="learn-lab-choices">
          <Play clock={clock} />
          <Button size="sm" variant="outline" onClick={() => clock.seek(0)}>
            Before
          </Button>
          <Button size="sm" variant="outline" onClick={() => clock.seek(1)}>
            At zero
          </Button>
        </div>
      </Bench>
    </div>
  )
}

export function Bridge() {
  const [mode, set] = useState<Drive>('Forward')
  const clock = usePlayback(2, 1)
  const { rpm, angle } = bridge(mode, clock.time)
  const highLeft = mode === 'Forward',
    highRight = mode === 'Reverse',
    brake = mode === 'Brake'
  const voltage = highLeft
    ? '+6 V'
    : highRight
      ? '−6 V'
      : brake
        ? '0 V'
        : 'Open'
  return (
    <div ref={clock.ref}>
      <Bench
        title="Change the motor connections"
        hint="Every trial starts at +60 rpm. Select a bridge state and compare the speed one second later."
        stats={{ State: mode, Drive: voltage, Speed: rpm.toFixed(1) + ' rpm' }}
        plot={
          <>
            {label(139, 22, '+6 V', gold)}
            {line(58, 46, 220, 46, gold, 3)}
            {line(58, 228, 220, 228, muted, 3)}
            {label(139, 253, '0 V')}
            {line(58, 137, 220, 137, mode === 'Coast' ? muted : mint, 4)}
            {[highLeft, highRight, highRight || brake, highLeft || brake].map(
              (closed, i) => {
                const x = i % 2 ? 220 : 58,
                  y = i < 2 ? 46 : 137
                return (
                  <g key={i}>
                    {line(x, y, x, y + 22, muted, 3)}
                    {line(x, y + 68, x, y + 91, muted, 3)}
                    {line(
                      x,
                      y + 22,
                      x + (closed ? 0 : 26),
                      y + 68,
                      closed ? mint : muted,
                      4,
                    )}
                    {dot(x, y + 22, 6, blue)}
                    {dot(x, y + 68, 6, blue)}
                  </g>
                )
              },
            )}
            <circle
              cx="139"
              cy="137"
              r="30"
              fill={ink}
              stroke={blue}
              strokeWidth="3"
            />
            {label(139, 137, 'M', blue)}
            {(highLeft || highRight) &&
              arrow(highLeft ? 110 : 168, 89, highLeft ? 58 : -58, 0, gold)}
            <g transform="translate(408 138)">
              <Wheel angle={angle} />
            </g>
            {label(
              408,
              249,
              rpm < -0.1 ? 'Reverse' : rpm > 0.1 ? 'Forward' : 'Stopped',
              mint,
            )}
          </>
        }
        reset={() => {
          set('Forward')
          clock.seek(1)
        }}
        result={
          brake
            ? 'Both low switches close. The spinning motor drives a current that opposes motion.'
            : mode === 'Coast'
              ? 'All switches open. The wheel slows through mechanical losses.'
              : mode === 'Reverse'
                ? 'The opposite diagonal swaps polarity. Speed passes through zero before reversing.'
                : 'The upper left and lower right switches maintain forward drive.'
        }
      >
        <div className="learn-lab-choices motor-modes">
          {modes.map((m) => (
            <Button
              key={m}
              size="sm"
              aria-pressed={mode === m}
              variant={mode === m ? 'default' : 'outline'}
              onClick={() => {
                set(m)
                clock.restart()
              }}
            >
              {m}
            </Button>
          ))}
        </div>
        <LabRange
          label="Time (s)"
          min={0}
          max={2}
          step={0.01}
          value={Number(clock.time.toFixed(2))}
          onChange={clock.seek}
          action={<Play clock={clock} />}
        />
      </Bench>
    </div>
  )
}

export function Pwm() {
  const [duty, set] = useState(50)
  const clock = usePlayback(3)
  const rpm = dutySpeed(duty)
  const drag = useDrag((x) => set(clamp(Math.round((x - 40) / 2.4), 0, 100)))
  return (
    <div ref={clock.ref}>
      <Bench
        title="Trade pulse width for speed"
        hint="Drag across the pulse diagram or adjust duty. Play three seconds of wheel motion at the resulting steady speed."
        drag={drag}
        stats={{
          Duty: duty + '%',
          Average: ((6 * duty) / 100).toFixed(2) + ' V',
          Wheel: rpm + ' rpm',
        }}
        plot={
          <>
            {label(160, 28, 'Four PWM cycles', blue)}
            {line(40, 162, 280, 162, muted)}
            {line(40, 72, 280, 72, muted, 1, true)}
            {series(4, (i) => (
              <g key={i}>
                <rect
                  x={40 + 60 * i}
                  y="72"
                  width={0.6 * duty}
                  height="90"
                  fill={blue}
                  opacity=".18"
                />
                <path
                  d={`M${40 + 60 * i} 162${duty === 0 ? 'h60' : duty === 100 ? 'm0 -90h60' : 'V72h' + 0.6 * duty + 'V162h' + (60 - 0.6 * duty)}`}
                  fill="none"
                  stroke={blue}
                  strokeWidth="4"
                />
              </g>
            ))}
            {line(40, 162 - 0.9 * duty, 280, 162 - 0.9 * duty, gold, 3, true)}
            {label(160, 202, 'Mean voltage', gold)}
            {line(40, 236, 280, 236, muted, 3)}
            {dot(40 + duty * 2.4, 236, 9, blue)}
            <g transform="translate(417 135)">
              <Wheel angle={rpm * 6 * clock.time} />
            </g>
            {label(417, 250, rpm ? 'Turning' : 'Stalled', mint)}
          </>
        }
        result={
          rpm
            ? 'The wheel responds to the average drive. The dashed line marks the mean voltage.'
            : 'At or below 20% duty the motor cannot overcome this load.'
        }
        reset={() => {
          clock.seek(0)
          set(50)
        }}
      >
        <LabRange
          label="Duty (%)"
          min={0}
          max={100}
          step={1}
          value={duty}
          onChange={(v) => {
            set(v)
            clock.seek(0)
          }}
          action={<Play clock={clock} />}
        />
      </Bench>
    </div>
  )
}

export function Hill() {
  const [slope, tilt] = useState(20)
  const [ratio, gear] = useState(4)
  const { demand, wheelTorque, amps, rpm, watts, stalled } = climb(slope, ratio)
  const drag = useDrag(
    (_, y) =>
      tilt(
        clamp(
          Math.round((Math.asin(clamp((186 - y) / 135, 0, 1)) * 180) / Math.PI),
          0,
          40,
        ),
      ),
    'xy',
  )
  return (
    <Bench
      title="Find a gear for the climb"
      hint="Drag the blue point up or change the slope. Try different reductions and look for the fastest wheel under load."
      drag={drag}
      stats={{
        Speed: rpm.toFixed(1) + ' rpm',
        Current: amps.toFixed(2) + ' A',
        Power: watts.toFixed(2) + ' W',
      }}
      plot={
        <>
          <g transform={`translate(152 186) rotate(${-slope})`}>
            {line(-107, 0, 135, 0, muted, 5)}
            {dot(135, 0, 9, blue)}
            <g transform="translate(0 -55) scale(.63)">
              <Wheel angle={slope} />
            </g>
            {arrow(-12, 23, -demand * 240, 0, gold)}
            {arrow(12, 23, wheelTorque * 240, 0, mint)}
          </g>
          {label(
            145,
            22,
            stalled ? 'Stall' : 'Climbing',
            stalled ? gold : mint,
          )}
          {[demand, wheelTorque].map((n, i) => (
            <g key={i} transform={`translate(0 ${i * 112})`}>
              {label(420, 38, i ? 'Delivered' : 'Required', i ? mint : gold)}
              {line(320, 73, 520, 73, muted, 6)}
              {line(320, 73, 320 + n * 520, 73, i ? mint : gold, 10)}
              {label(420, 109, n.toFixed(3) + ' N·m')}
            </g>
          ))}
        </>
      }
      result={
        stalled
          ? 'The load exceeds available torque. Current reaches its limit and mechanical power falls to zero.'
          : 'More reduction lowers the motor torque needed, but each wheel turn takes more motor turns.'
      }
      reset={() => {
        tilt(20)
        gear(4)
      }}
    >
      <LabRange
        label="Slope (°)"
        min={0}
        max={40}
        step={1}
        value={slope}
        onChange={tilt}
      />
      <LabRange
        label="Gear reduction"
        min={2}
        max={12}
        step={1}
        value={ratio}
        onChange={gear}
      />
    </Bench>
  )
}

export function Encoder() {
  const [rpm, set] = useState(15)
  const [windowMs, resize] = useState(100)
  const clock = usePlayback(3)
  const index = Math.min(5, Math.floor(clock.time * 2))
  const { edges, estimate } = encoder(rpm, windowMs, index)
  const drag = useDrag((x) => clock.seek(clamp((x - 244) / 96, 0, 3)))
  return (
    <div ref={clock.ref}>
      <Bench
        title="Count the encoder edges"
        hint="Play six windows or drag across the trace. Compare a short window with one five times as long."
        drag={drag}
        stats={{
          Edges: String(edges),
          Estimate: estimate.toFixed(0) + ' rpm',
          Actual: rpm + ' rpm',
        }}
        plot={
          <>
            <g transform="translate(117 135)">
              <Wheel
                encoderDisk
                angle={(rpm * 6 * windowMs * clock.time * 2) / 1000}
              />
            </g>
            {arrow(117, 15, 0, 29, gold)}
            {label(117, 252, edgesPerTurn + ' edges', mint)}
            {label(388, 26, 'Edges per window')}
            {series(6, (i) => (
              <g key={i}>
                <rect
                  x={244 + i * 48}
                  y="55"
                  width="46"
                  height="152"
                  fill={i === index ? blue : muted}
                  opacity={i === index ? 0.24 : 0.08}
                />
                {label(
                  267 + i * 48,
                  80,
                  String(encoder(rpm, windowMs, i).edges),
                  i === index ? blue : muted,
                )}
              </g>
            ))}
            {line(244, 190, 532, 190, muted)}
            {series(encoder(rpm, windowMs * 6, 0).edges, (i) => (
              <g key={i}>
                {line(
                  244 +
                    ((i + 1) * 48 * 60000) / (rpm * windowMs * edgesPerTurn),
                  120,
                  244 +
                    ((i + 1) * 48 * 60000) / (rpm * windowMs * edgesPerTurn),
                  190,
                  mint,
                  3,
                )}
              </g>
            ))}
            {line(
              244 + clock.time * 96,
              48,
              244 + clock.time * 96,
              213,
              gold,
              3,
            )}
            {label(388, 244, windowMs + ' ms each', blue)}
          </>
        }
        result={
          edges === 0
            ? 'No edge in this window. A slowly turning wheel can look stationary.'
            : 'More edges per window reduce rounding error, but delay the next reading.'
        }
        reset={() => {
          set(15)
          resize(100)
          clock.seek(0)
        }}
      >
        <LabRange
          label="Wheel speed (rpm)"
          min={5}
          max={60}
          step={5}
          value={rpm}
          onChange={set}
        />
        <LabRange
          label="Window (ms)"
          min={100}
          max={500}
          step={100}
          value={windowMs}
          onChange={resize}
        />
        <LabRange
          label="Window number"
          min={1}
          max={6}
          step={1}
          value={index + 1}
          onChange={(n) => clock.seek((n - 1) / 2)}
          action={<Play clock={clock} />}
        />
      </Bench>
    </div>
  )
}
