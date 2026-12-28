import { Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { LabRange, LabReset } from './lab'
const evidence = [
  ['Pagination', 'Page cursors expire after 15 minutes.'],
  ['Errors', 'CURSOR_EXPIRED means the cursor is too old.'],
  ['Overview', 'List endpoints support cursor pagination.'],
]
export default function RetrievalLab() {
  const [depth, setDepth] = useState(1)
  return (
    <div className="learn-figure learn-demo">
      <h3 data-page-reveal className="learn-figure-heading">
        Why did CURSOR_EXPIRED appear after 16 minutes?
      </h3>
      <p data-page-reveal className="learn-lab-message">
        Select the last source to send from this ranking. How many sources does
        the assistant need to explain both the time limit and the error?
      </p>
      <ol className="learn-evidence">
        {evidence.map(([label, excerpt], index) => (
          <li key={label} data-included={index < depth}>
            <button
              type="button"
              aria-pressed={depth === index + 1}
              onClick={() => setDepth(index + 1)}
            >
              <strong>
                {index < depth ? (
                  <Check aria-hidden="true" />
                ) : (
                  <Plus aria-hidden="true" />
                )}
                {index + 1} · {label}
              </strong>{' '}
              {excerpt}
            </button>
          </li>
        ))}
      </ol>
      <LabRange
        action={<LabReset onReset={() => setDepth(1)} />}
        label="Sources sent"
        min={1}
        max={3}
        step={1}
        value={depth}
        onChange={setDepth}
      />
      <p role="status" className="learn-answer">
        {depth === 1
          ? 'The cursor lasts 15 minutes. The error code is still unexplained.'
          : 'The error means the cursor is too old. At 16 minutes it has expired.'}
      </p>
    </div>
  )
}
