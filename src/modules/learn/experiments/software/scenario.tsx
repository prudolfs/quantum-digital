import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LabRange, LabReset } from '../lab'
import { useDrag } from '../use-drag'
import { clamp } from '../stage'

type Range = [name: string, minimum: number, maximum: number, start: number]
type Choice = [name: string, ...options: string[]]
type Diagram = { visual: ReactNode; result: string }
export type Scenario = {
  title: string
  hint: string
  ranges?: Range[]
  choices?: Choice[]
  field?: [label: string, initial: string]
  actions?: string[]
  actionLimit?: number
  clearOnEdit?: boolean
  blur?: boolean
  trackPeak?: boolean
  render: (
    ranges: number[],
    choices: number[],
    text: string,
    events: number[],
  ) => Diagram
}
export function scenario({
  title,
  hint,
  ranges = [],
  choices = [],
  field,
  actions = [],
  actionLimit,
  blur,
  trackPeak,
  clearOnEdit,
  render,
}: Scenario) {
  const initial = ranges.map((r) => r[3])
  const first = choices.map(() => 0)
  return function SoftwareExperiment() {
    const [values, set] = useState(initial)
    const [modes, select] = useState(first)
    const [text, edit] = useState(field?.[1] ?? '')
    const [events, record] = useState<number[]>([])
    function reset() {
      set(initial)
      select(first)
      edit(field?.[1] ?? '')
      record([])
    }
    function act(i: number) {
      record((prev) => [...prev, i].slice(actionLimit ? -actionLimit : 0))
    }
    function changeRange(index: number, n: number) {
      set(values.map((v, j) => (index === j ? n : v)))
      if (trackPeak) record(([peak = initial[index]]) => [Math.max(peak, n)])
    }
    const { visual, result } = render(values, modes, text, events)
    const drag = useDrag((x) => {
      if (!ranges.length) return
      const [, lo, hi] = ranges[0]
      changeRange(0, Math.round(lo + (hi - lo) * clamp((x - 20) / 520, 0, 1)))
    })
    return (
      <div className="learn-figure learn-demo learn-stage software-lab">
        <h3 data-page-reveal className="learn-figure-heading">
          {title}
        </h3>
        <p data-page-reveal className="learn-lab-message">
          {hint}
        </p>
        <div className="learn-launch">
          <svg
            viewBox="0 0 560 244"
            role="img"
            aria-label={title}
            {...(ranges.length ? drag : {})}
          >
            {visual}
          </svg>
        </div>
        <div className="software-result" role="status">
          {result}
        </div>
        {field && (
          <label className="software-field">
            {field[0]}
            <Input
              value={text}
              autoComplete="off"
              spellCheck={false}
              onBlur={() => {
                if (blur) act(0)
              }}
              onChange={(e) => {
                edit(e.target.value)
                if (clearOnEdit) record([])
                if (blur) record((prev) => (prev.includes(0) ? [0] : []))
              }}
            />
          </label>
        )}
        <div className="learn-demo-pair">
          {ranges.map(([name, min, max], i) => (
            <LabRange
              key={name}
              label={name}
              min={min}
              max={max}
              step={1}
              value={values[i]}
              onChange={(n) => changeRange(i, n)}
            />
          ))}
        </div>
        {choices.map(([name, ...options], i) => (
          <div
            className="software-switch"
            key={name}
            role="group"
            aria-label={name}
          >
            <span>{name}</span>
            <div className="learn-lab-choices">
              {options.map((option, k) => (
                <Button
                  key={option}
                  size="sm"
                  variant={modes[i] === k ? 'default' : 'outline'}
                  aria-pressed={modes[i] === k}
                  onClick={() => select(modes.map((m, j) => (j === i ? k : m)))}
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>
        ))}
        <div className="software-actions">
          {actions.map((action, i) => (
            <Button
              size="sm"
              key={action}
              variant="outline"
              type="button"
              onClick={() => act(i)}
            >
              {action}
            </Button>
          ))}
          <LabReset onReset={reset} />
        </div>
      </div>
    )
  }
}
export function show(visual: ReactNode, result: string): Diagram {
  return { visual, result }
}
