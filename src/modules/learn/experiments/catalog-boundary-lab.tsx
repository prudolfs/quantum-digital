import { useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

const callers = ['Library page', 'Lesson rail', 'Sitemap']

export default function CatalogBoundaryLab() {
  const [changed, setChanged] = useState(false)
  const hydrated = useHydrated()

  return (
    <figure className="learn-figure learn-scenario">
      <figcaption>
        <h2 className="learn-figure-heading">
          One ordering rule, three callers
        </h2>
      </figcaption>
      <p className="learn-lab-message">
        Order the lessons by title, then switch to an explicit prerequisite
        order.
      </p>
      <div className="learn-comparison">
        <section>
          <div className="learn-comparison-heading">
            <h3>Rule repeated by each caller</h3>
            {changed && <small>3 edits</small>}
          </div>
          <ul className="learn-case-list">
            {callers.map((caller) => (
              <li key={caller}>
                <span>{caller}</span>
                <small data-needs-edit={changed}>
                  {changed ? 'Edit ordering here' : 'Sorts by title'}
                </small>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <div className="learn-comparison-heading">
            <h3>Rule owned by the catalog</h3>
            {changed && <small>1 edit</small>}
          </div>
          <ul className="learn-case-list">
            <li>
              <span>Catalog</span>
              <small data-needs-edit={changed}>
                {changed ? 'Edit ordering here' : 'Sorts by title'}
              </small>
            </li>
            <li>
              <span>All three callers</span>
              <small>Use ordered links</small>
            </li>
          </ul>
        </section>
      </div>
      <div className="learn-scenario-result" role="status">
        <strong>
          {changed ? 'Perceptron → Activation' : 'Activation → Perceptron'}
        </strong>
        <span>
          {changed
            ? 'Edits needed: 3 callers or 1 catalog module.'
            : 'Both designs start with the same title order.'}
        </span>
      </div>
      <div className="learn-lab-actions">
        <Button
          size="sm"
          variant="outline"
          className="learn-primary-action"
          type="button"
          disabled={!hydrated}
          onClick={() => setChanged(!changed)}
        >
          <span>
            {changed ? 'Restore title order' : 'Switch to prerequisite order'}
          </span>
          {changed ? (
            <RotateCcw data-icon="inline-end" aria-hidden="true" />
          ) : (
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          )}
        </Button>
      </div>
    </figure>
  )
}
