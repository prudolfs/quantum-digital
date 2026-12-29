import { Button } from '@/components/ui/button'
import { LabRange } from '../lab'
import type { usePlayback } from '../playback'
import { mint, gold, blue, ink, muted, line, dot, series, rad } from '../stage'
import { tick } from './mobile'
export function Rover({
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

export function Time({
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
