import { useId, useRef, useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { LabSelect } from './lab-select'

const lessons = [
  { id: 'activation', title: 'Activation' },
  { id: 'perceptron', title: 'Perceptron' },
  { id: 'forward', title: 'Forward propagation' },
  { id: 'loss', title: 'Loss functions' },
  { id: 'gradient', title: 'Gradient descent' },
  { id: 'backprop', title: 'Backpropagation' },
  { id: 'generalization', title: 'Generalization' },
  { id: 'train-data', title: 'Training data' },
  { id: 'validation-data', title: 'Validation data' },
]
const rowHeight = 120
const visibleRows = 2

type DraftOwner = 'row' | 'screen'

const owners: { value: DraftOwner; label: string }[] = [
  { value: 'row', label: 'Inside the row' },
  { value: 'screen', label: 'In the screen' },
]

function NoteRow({
  lesson,
  index,
  draft,
  onDraftChange,
  disabled,
}: {
  lesson: string
  index: number
  draft?: string
  onDraftChange?: (text: string) => void
  disabled: boolean
}) {
  const [localDraft, setLocalDraft] = useState('')
  const id = useId()
  const value = onDraftChange ? (draft ?? '') : localDraft

  return (
    <li
      className="learn-window-row"
      style={{ top: index * rowHeight, height: rowHeight }}
      aria-posinset={index + 1}
      aria-setsize={lessons.length}
    >
      <div className="learn-draft-row" data-has-draft={value.trim().length > 0}>
        <Field>
          <FieldLabel htmlFor={id}>{lesson}</FieldLabel>
          <Input
            id={id}
            aria-label={`Draft for ${lesson}`}
            placeholder="Write a draft"
            value={value}
            disabled={disabled}
            onChange={(event) =>
              (onDraftChange ?? setLocalDraft)(event.currentTarget.value)
            }
          />
        </Field>
      </div>
    </li>
  )
}

function ListWindow({ owner }: { owner: DraftOwner }) {
  const hydrated = useHydrated()
  const viewport = useRef<HTMLDivElement>(null)
  const [first, setFirst] = useState(0)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const start = Math.max(0, first - 1)
  const end = Math.min(lessons.length, first + visibleRows + 1)
  const atTop = first === 0
  const canWriteAboveWindow = owner === 'screen'

  function jump() {
    const next = atTop ? 4 : 0
    if (viewport.current) viewport.current.scrollTop = next * rowHeight
    setFirst(next)
  }

  return (
    <>
      <div className="learn-window-toolbar">
        <p>
          Mounted rows {start + 1}–{end} of {lessons.length}
        </p>
        <Button
          className="learn-primary-action"
          variant="outline"
          size="sm"
          disabled={!hydrated}
          onClick={jump}
        >
          <span>{atTop ? 'Jump to later lessons' : 'Back to Activation'}</span>
          {atTop ? (
            <ArrowDown data-icon="inline-end" aria-hidden="true" />
          ) : (
            <ArrowUp data-icon="inline-end" aria-hidden="true" />
          )}
        </Button>
      </div>
      <div
        className="learn-window-viewport"
        ref={viewport}
        role="region"
        aria-label="Scrollable lesson notes"
        tabIndex={0}
        style={{ height: rowHeight * visibleRows + 2 }}
        onScroll={(event) =>
          setFirst(
            Math.max(0, Math.floor(event.currentTarget.scrollTop / rowHeight)),
          )
        }
      >
        <ol
          style={{ height: lessons.length * rowHeight }}
          aria-label="Lesson rows"
        >
          {lessons.slice(start, end).map((lesson, offset) => (
            <NoteRow
              key={lesson.id}
              lesson={lesson.title}
              index={start + offset}
              draft={drafts[lesson.id]}
              onDraftChange={
                canWriteAboveWindow
                  ? (text) =>
                      setDrafts((previous) => ({
                        ...previous,
                        [lesson.id]: text,
                      }))
                  : undefined
              }
              disabled={!hydrated}
            />
          ))}
        </ol>
      </div>
      <div className="learn-scenario-result" role="status">
        {start > 0
          ? 'Activation is outside the render window and has unmounted.'
          : 'Activation is mounted.'}{' '}
        {owner === 'screen'
          ? 'Drafts are stored in the screen.'
          : 'Each row owns its draft.'}
      </div>
    </>
  )
}

export default function VirtualizedListLab() {
  const [owner, setOwner] = useState<DraftOwner>('row')

  return (
    <figure className="learn-figure learn-scenario">
      <figcaption className="learn-figure-heading">
        Scroll a draft out of the render window
      </figcaption>
      <LabSelect
        label="Draft owner"
        items={owners}
        value={owner}
        onChange={setOwner}
      />
      <ListWindow key={owner} owner={owner} />
    </figure>
  )
}
