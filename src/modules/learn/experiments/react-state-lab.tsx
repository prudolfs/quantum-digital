import { useId, useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { ArrowDownUp, RotateCcw } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { LabSelect } from './lab-select'

const lessons = [
  { id: 'activation', title: 'Activation' },
  { id: 'perceptron', title: 'Perceptron' },
] as const

const keys = [
  { value: 'lesson-id', label: 'Lesson ID' },
  { value: 'position', label: 'List position' },
] as const

type KeyStrategy = (typeof keys)[number]['value']

function DraftRow({
  title,
  rowKey,
  disabled,
  animatePosition,
}: {
  title: string
  rowKey: string
  disabled: boolean
  animatePosition: boolean
}) {
  const [draft, setDraft] = useState('')
  const inputId = useId()

  return (
    <motion.li
      className="learn-draft-row"
      layout={animatePosition ? 'position' : false}
      transition={{ duration: 0.24 }}
      data-has-draft={draft.trim().length > 0}
    >
      <div className="learn-draft-heading">
        <h3>{title}</h3>
        <span>
          key <code>{rowKey}</code>
        </span>
      </div>
      <Field>
        <FieldLabel htmlFor={inputId} className="sr-only">
          Draft for {title}
        </FieldLabel>
        <Input
          id={inputId}
          placeholder="Write a draft"
          value={draft}
          disabled={disabled}
          onChange={(event) => setDraft(event.currentTarget.value)}
        />
      </Field>
    </motion.li>
  )
}

export default function ReactStateLab() {
  const [strategy, setStrategy] = useState<KeyStrategy>('lesson-id')
  const [reversed, setReversed] = useState(false)
  const [trial, setTrial] = useState(0)
  const [hasReordered, setHasReordered] = useState(false)
  const hydrated = useHydrated()
  const reducedMotion = useReducedMotion()
  const ordered = reversed ? [lessons[1], lessons[0]] : lessons

  return (
    <figure className="learn-figure learn-scenario">
      <figcaption className="learn-figure-heading">
        Which row keeps the draft?
      </figcaption>
      <LabSelect
        label="Key strategy"
        items={[...keys]}
        value={strategy}
        onChange={(next) => {
          setStrategy(next)
          setHasReordered(false)
        }}
      />
      <ol
        className="learn-draft-list"
        aria-label="Editable lesson rows"
        key={`${strategy}-${trial}`}
      >
        {ordered.map((lesson, index) => {
          const key = strategy === 'lesson-id' ? lesson.id : String(index)
          return (
            <DraftRow
              key={key}
              rowKey={key}
              title={lesson.title}
              disabled={!hydrated}
              animatePosition={
                hydrated && !reducedMotion && strategy === 'lesson-id'
              }
            />
          )
        })}
      </ol>
      <div className="learn-lab-actions">
        <Button
          className="learn-primary-action"
          variant="outline"
          size="sm"
          disabled={!hydrated}
          onClick={() => {
            setReversed((order) => !order)
            setHasReordered(true)
          }}
        >
          <span>Reverse order</span>
          <ArrowDownUp data-icon="inline-end" aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hydrated}
          onClick={() => {
            setTrial((number) => number + 1)
            setReversed(false)
            setHasReordered(false)
          }}
        >
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          <span>Reset drafts</span>
        </Button>
      </div>
      <div className="learn-scenario-result" role="status">
        {hasReordered
          ? `${ordered[0].title} is first. ${strategy === 'lesson-id' ? 'Drafts follow their lesson.' : 'Drafts stay in their original list positions.'}`
          : 'Write a draft in either row, then reverse the order. Changing the key strategy clears the drafts for a fresh comparison.'}
      </div>
    </figure>
  )
}
