import { useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LabSelect } from './lab-select'

type RetryPolicy = 'repeat-write' | 'replay-receipt'
type Stage = 'ready' | 'response-lost' | 'retried'

const policies: { value: RetryPolicy; label: string }[] = [
  { value: 'repeat-write', label: 'Write again on retry' },
  { value: 'replay-receipt', label: 'Return the saved receipt' },
]

const steps = ['Send request', 'Response lost', 'Retry']

export default function ImportRetryLab() {
  const [policy, setPolicy] = useState<RetryPolicy>('repeat-write')
  const [stage, setStage] = useState<Stage>('ready')
  const hydrated = useHydrated()
  const attempts = stage === 'ready' ? 0 : stage === 'response-lost' ? 1 : 2
  const rows =
    stage === 'ready'
      ? 0
      : stage === 'retried' && policy === 'repeat-write'
        ? 4
        : 2
  const status =
    stage === 'ready'
      ? 'Send the import to write two lessons.'
      : stage === 'response-lost'
        ? 'The server committed the two rows, but the client never got the response.'
        : policy === 'replay-receipt'
          ? 'The retry returned the existing receipt. Nothing was written again.'
          : 'The retry committed the same rows again, creating duplicates.'

  return (
    <figure className="learn-figure learn-scenario">
      <figcaption>
        <h2 className="learn-figure-heading">Retry the same import</h2>
      </figcaption>
      <div className="learn-scenario-fields">
        <LabSelect
          label="Retry policy"
          items={policies}
          value={policy}
          onChange={setPolicy}
          disabled={stage !== 'ready'}
        />
      </div>
      <ol className="learn-retry-steps" aria-label="Import attempt">
        {steps.map((step, index) => (
          <li
            key={step}
            data-done={index < attempts}
            aria-current={index === attempts ? 'step' : undefined}
          >
            {step}
          </li>
        ))}
      </ol>
      <dl className="learn-scenario-metrics">
        <div>
          <dt>Operation ID</dt>
          <dd>lesson-import-42</dd>
        </div>
        <div>
          <dt>Requests sent</dt>
          <dd>{attempts}</dd>
        </div>
        <div>
          <dt>Rows stored</dt>
          <dd>{rows}</dd>
        </div>
      </dl>
      <div className="learn-scenario-result" role="status">
        {status} Rows stored: {rows}.
      </div>
      <div className="learn-lab-actions">
        <Button
          size="sm"
          type="button"
          variant="outline"
          className="learn-primary-action"
          disabled={!hydrated || stage === 'retried'}
          onClick={() =>
            setStage(stage === 'ready' ? 'response-lost' : 'retried')
          }
        >
          <span>{stage === 'ready' ? 'Send import' : 'Retry import'}</span>
          <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          type="button"
          disabled={!hydrated || stage === 'ready'}
          onClick={() => setStage('ready')}
        >
          <RotateCcw data-icon="inline-start" aria-hidden="true" />{' '}
          <span>Reset import</span>
        </Button>
      </div>
    </figure>
  )
}
