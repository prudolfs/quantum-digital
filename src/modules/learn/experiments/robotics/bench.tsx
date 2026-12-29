import { useHydrated } from '@tanstack/react-router'
import { type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { LabRange, LabReset } from '../lab'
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
  grip,
} from '../stage'
import { divider, resistor } from './electronics'

type Props = {
  title: string
  hint: string
  plot: ReactNode
  stats: Record<string, string>
  children: ReactNode
  reset: () => void
  result: string
  drag?: ReturnType<typeof useDrag>
}
export function Bench({
  title,
  hint,
  plot,
  stats,
  children,
  reset,
  result,
  drag,
}: Props) {
  const hydrated = useHydrated()
  return (
    <div className="learn-figure learn-demo learn-stage learn-bench">
      <h3 className="learn-figure-heading">{title}</h3>
      <p className="learn-lab-message">{hint}</p>
      <div className="learn-launch">
        <svg
          {...drag}
          viewBox="0 0 560 278"
          role="img"
          aria-label={
            title +
            '. ' +
            Object.entries(stats)
              .map(([k, v]) => k + ' ' + v)
              .join(', ')
          }
        >
          {plot}
        </svg>
      </div>
      <div className="learn-motion-stats">
        {Object.entries(stats).map(([key, value]) => (
          <span key={key}>
            {key}
            <strong>{value}</strong>
          </span>
        ))}
      </div>
      <fieldset className="contents" disabled={!hydrated} aria-label={title}>
        {children}
      </fieldset>
      <div className="flex items-start gap-3 mt-3">
        <p className="robotics-result flex-1" role="status">
          {result}
        </p>
        <LabReset onReset={reset} />
      </div>
    </div>
  )
}

function Supply() {
  return (
    <>
      {line(65, 84, 65, 123, muted, 4)}
      {line(65, 147, 65, 218, muted, 4)}
      {line(40, 123, 90, 123, gold, 6)}
      {line(52, 147, 78, 147, gold, 6)}
      {label(30, 99, '+', gold)}
      {label(30, 166, '−', gold)}
      {label(65, 250, '5 V', gold)}
    </>
  )
}

function Resistor({ x, y, value }: { x: number; y: number; value: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-60 0h12l8 -14 16 28 16 -28 16 28 16 -28 16 28 8 -14h12"
        stroke={violet}
        strokeWidth="4"
        fill="none"
        strokeLinejoin="round"
      />
      {label(0, -39, value, violet)}
    </g>
  )
}

export function Led() {
  const [closed, close] = useState(false)
  const [forward, orient] = useState(true)
  const lit = closed && forward
  const color = lit ? mint : muted
  return (
    <Bench
      title="Light the rover’s status LED"
      hint="Close the return switch. Flip the LED with the switch still closed and watch the current."
      stats={{
        Switch: closed ? 'Closed' : 'Open',
        Current: lit ? '10 mA' : '0 mA',
        LED: lit ? 'On' : 'Off',
      }}
      plot={
        <>
          <Supply />
          <path
            d="M65 84H170M290 84H442V218H294M210 218H65"
            stroke={color}
            fill="none"
            strokeWidth="4"
          />
          <Resistor x={230} y={84} value="300 Ω" />
          <g transform="translate(442 144)">
            {lit &&
              [65, 49, 35].map((r) => (
                <circle key={r} r={r} fill={gold} opacity=".15" />
              ))}
            <circle
              r="33"
              fill={ink}
              stroke={lit ? gold : muted}
              strokeWidth="3"
            />
            <g transform={forward ? 'rotate(0)' : 'rotate(180)'}>
              <path
                d="M-18 -16H18L0 14Z M-18 15H18"
                stroke={lit ? gold : muted}
                strokeWidth="4"
                fill={lit ? gold : 'none'}
              />
            </g>
            {lit && (
              <>
                {arrow(40, -13, 28, -27, gold)}
                {arrow(48, 6, 28, -27, gold)}
              </>
            )}
          </g>
          {line(210, 218, 294, closed ? 218 : 178, blue, 6)}
          {dot(210, 218, 8, blue)}
          {dot(294, 218, 8, blue)}
          {label(252, 251, closed ? 'Closed' : 'Open', blue)}
          {lit && (
            <>
              <path
                d="M65 119V84H165 M295 84H442V108 M442 181V218H65V152"
                className="learn-current"
                stroke={mint}
                strokeWidth="8"
                strokeDasharray="2 24"
                strokeLinecap="round"
                fill="none"
              />
              {arrow(100, 84, 39, 0, mint)}
              {arrow(172, 218, -40, 0, mint)}
            </>
          )}
          {label(
            252,
            136,
            forward ? 'Forward' : 'Reversed',
            lit ? mint : muted,
          )}
        </>
      }
      result={
        !closed
          ? 'The gap breaks the loop. No current flows.'
          : lit
            ? 'Current leaves +, passes through the resistor and LED, then returns to −.'
            : 'The switch is closed, but the reversed LED blocks current in this model.'
      }
      reset={() => {
        close(false)
        orient(true)
      }}
    >
      <div className="learn-lab-choices">
        <Button size="sm" onClick={() => close(!closed)}>
          {closed ? 'Open switch' : 'Close switch'}
        </Button>
        <Button size="sm" variant="outline" onClick={() => orient(!forward)}>
          Flip LED
        </Button>
      </div>
    </Bench>
  )
}

export function Meter() {
  const [ohms, set] = useState(500)
  const [series, insert] = useState(false)
  const { amps, watts } = resistor(ohms)
  const current = (1000 * amps).toFixed(1) + ' mA'
  return (
    <Bench
      title="Measure one resistor"
      hint="Place the meter across the resistor or in the return wire. Double the resistance and compare the readings."
      stats={{
        Voltage: '5.00 V',
        Current: current,
        Power: (watts * 1000).toFixed(1) + ' mW',
      }}
      plot={
        <>
          <Supply />
          <path
            d="M65 84H230M350 84H494V218H65"
            stroke={muted}
            strokeWidth="4"
            fill="none"
          />
          <Resistor x={290} y={84} value={ohms + ' Ω'} />
          {!series && (
            <>
              <path
                d="M166 84V151H275M310 151H415V84"
                stroke={blue}
                fill="none"
                strokeWidth="4"
              />
              {dot(166, 84, 7, blue)}
              {dot(415, 84, 7, blue)}
            </>
          )}
          <g transform={`translate(290 ${series ? 218 : 151})`}>
            <rect
              x="-89"
              y="-35"
              width="178"
              height="70"
              rx="14"
              fill={ink}
              stroke={blue}
              strokeWidth="4"
            />
            {label(0, 0, series ? current : '5.00 V', mint)}
          </g>
          {arrow(475, 218, -55, 0, mint)}
          {arrow(93, 84, 42, 0, mint)}
        </>
      }
      result={
        series
          ? 'All the loop current passes through the ideal ammeter.'
          : 'The voltmeter compares two points. This ideal meter draws no current.'
      }
      reset={() => {
        set(500)
        insert(false)
      }}
    >
      <LabRange
        label="Resistance (Ω)"
        value={ohms}
        min={100}
        max={1500}
        step={50}
        onChange={set}
      />
      <div className="learn-lab-choices">
        {['Across · V', 'In series · A'].map((text, i) => (
          <Button
            size="sm"
            key={text}
            aria-pressed={series === !!i}
            variant={series === !!i ? 'default' : 'outline'}
            onClick={() => insert(!!i)}
          >
            {text}
          </Button>
        ))}
      </div>
    </Bench>
  )
}

export function Probe() {
  return <Divider loaded={false} />
}
export function Load() {
  return <Divider loaded />
}

function Divider({ loaded }: { loaded: boolean }) {
  const [probe, move] = useState(1)
  const [connected, connect] = useState(false)
  const [value, set] = useState(10)
  const { lower, volts, milliamps } = divider(
    10,
    loaded ? 10 : value,
    connected ? value : undefined,
  )
  const drag = useDrag((x) => move(x < 180 ? 0 : x < 380 ? 1 : 2))
  const reading = [5, volts, 0][probe].toFixed(2) + ' V'
  const names = ['Input', 'Tap', 'Return']
  return (
    <Bench
      title={loaded ? 'Connect a second load' : 'Move the voltage probe'}
      hint={
        loaded
          ? 'Compare the tap before and after connecting a load across the lower resistor.'
          : 'Drag the probe to a node or choose it below. Change the lower resistor and find which reading moves.'
      }
      drag={loaded ? undefined : drag}
      stats={{
        [names[probe]]: reading,
        'Lower leg': lower.toFixed(2) + ' kΩ',
        Current: milliamps.toFixed(3) + ' mA',
      }}
      plot={
        <>
          <Supply />
          {line(65, 84, 495, 84, muted, 3)}
          {line(495, 84, 495, 218, muted, 3)}
          {line(495, 218, 65, 218, muted, 3)}
          <rect x="119" y="65" width="120" height="38" fill={ink} />
          <rect x="323" y="65" width="120" height="38" fill={ink} />
          <Resistor x={179} y={84} value="10 kΩ" />
          <Resistor x={383} y={84} value={(loaded ? 10 : value) + ' kΩ'} />
          {[80, 280, 480].map((x, i) => (
            <g key={x}>{dot(x, 84, 8, i === probe ? mint : blue)}</g>
          ))}
          {loaded ? (
            <>
              <path
                d="M280 84V175H323M443 175H480V84"
                stroke={connected ? mint : muted}
                strokeDasharray={connected ? '' : '8 8'}
                fill="none"
                strokeWidth="3"
              />
              <Resistor
                x={383}
                y={175}
                value={connected ? value + ' kΩ' : 'Open'}
              />
              {label(172, 157, reading, mint)}
              {line(227, 151, 280, 84, mint)}
            </>
          ) : (
            <>
              {line([80, 280, 480][probe], 84, 280, 165, mint, 3)}
              {grip([80, 280, 480][probe], 84, mint)}
              {label(280, 185, reading, mint)}
            </>
          )}
          {label(280, 251, 'Return · 0 V')}
        </>
      }
      result={
        loaded
          ? connected
            ? 'Current splits at the tap. The two parallel branches lower its voltage.'
            : 'The two 10 kΩ resistors split the supply equally with the load disconnected.'
          : probe === 1
            ? 'The tap reads the voltage across the lower resistor.'
            : 'The source holds this endpoint fixed as the tap voltage changes.'
      }
      reset={() => {
        set(10)
        move(1)
        connect(false)
      }}
    >
      <LabRange
        label={loaded ? 'Load (kΩ)' : 'Lower resistor (kΩ)'}
        min={1}
        max={40}
        step={1}
        value={value}
        onChange={set}
      />
      <div className="learn-lab-choices">
        {loaded ? (
          <Button size="sm" onClick={() => connect(!connected)}>
            {connected ? 'Disconnect load' : 'Connect load'}
          </Button>
        ) : (
          names.map((name, i) => (
            <Button
              key={name}
              size="sm"
              variant={i === probe ? 'default' : 'outline'}
              aria-pressed={i === probe}
              onClick={() => move(i)}
            >
              {name}
            </Button>
          ))
        )}
      </div>
    </Bench>
  )
}
