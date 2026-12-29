import { Button } from '@/components/ui/button'
import { LabRange } from '../lab'
import type { usePlayback } from '../playback'
import { tick } from './mobile'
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

export function Choices({
  names,
  value,
  choose,
}: {
  names: string[]
  value: number
  choose: (i: number) => void
}) {
  return (
    <div className="learn-lab-choices">
      {names.map((name, i) => (
        <Button
          key={name}
          size="sm"
          aria-pressed={i === value}
          variant={i === value ? 'default' : 'outline'}
          onClick={() => choose(i)}
        >
          {name}
        </Button>
      ))}
    </div>
  )
}
