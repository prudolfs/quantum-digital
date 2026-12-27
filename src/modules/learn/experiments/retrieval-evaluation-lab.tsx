import { useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { LabSelect } from './lab-select'
import {
  evaluateRetrieval,
  retrievalCases,
  retrievalLessons,
  type Retriever,
} from './retrieval-fixture'

const queryItems = [
  { value: '0', label: 'Lost acknowledgement' },
  { value: '1', label: 'Neural-network prediction' },
  { value: '2', label: 'Find the FastAPI lesson' },
  { value: '3', label: 'Audio synthesis' },
]

const retrieverItems: { value: Retriever; label: string }[] = [
  { value: 'lexical', label: 'Title matching' },
  { value: 'expanded', label: 'Title and related terms' },
]

export default function RetrievalEvaluationLab() {
  const [query, setQuery] = useState('0')
  const [retriever, setRetriever] = useState<Retriever>('lexical')
  const [limit, setLimit] = useState(2)
  const hydrated = useHydrated()
  const example = retrievalCases[Number(query)]
  const { candidates, matches, recall } = evaluateRetrieval(
    example,
    retriever,
    limit,
  )

  return (
    <figure className="learn-figure learn-scenario">
      <figcaption>
        <h2 className="learn-figure-heading">
          Compare what two retrievers return
        </h2>
      </figcaption>
      <div className="learn-scenario-fields">
        <LabSelect
          label="Query"
          items={queryItems}
          value={query}
          onChange={setQuery}
        />
        <LabSelect
          label="Retriever"
          items={retrieverItems}
          value={retriever}
          onChange={setRetriever}
        />
      </div>
      <p className="learn-scenario-question">{example.question}</p>
      <div className="learn-limit-picker">
        <p>Candidate limit</p>
        <RadioGroup
          className="learn-limit-options"
          aria-label="Candidate limit"
          value={limit}
          onValueChange={setLimit}
          disabled={!hydrated}
        >
          {[1, 2, 3].map((count) => (
            <Radio.Root
              key={count}
              value={count}
              nativeButton
              render={<button type="button" />}
            >
              {count}
            </Radio.Root>
          ))}
        </RadioGroup>
      </div>
      <div className="learn-scenario-result" role="status">
        {recall === null
          ? candidates.length
            ? 'Unexpected candidate for a query with no match.'
            : 'Correctly returned no candidates.'
          : `Recall at ${limit}: ${matches} of ${example.expected.length} relevant lessons (${Math.round(recall * 100)}%).`}
      </div>
      <div className="learn-comparison">
        <section>
          <h3>Expected lessons</h3>
          {example.expected.length === 0 ? (
            <p>No useful match.</p>
          ) : (
            <ul className="learn-case-list">
              {example.expected.map((id) => (
                <li key={id}>{retrievalLessons[id]}</li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h3>Retrieved lessons</h3>
          {candidates.length === 0 ? (
            <p>No candidates returned.</p>
          ) : (
            <ol className="learn-case-list">
              {candidates.map((id, index) => (
                <li key={id}>
                  <span>
                    {index + 1}. {retrievalLessons[id]}
                  </span>
                  <small>
                    {example.expected.includes(id) ? 'Relevant' : 'Unrelated'}
                  </small>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </figure>
  )
}
