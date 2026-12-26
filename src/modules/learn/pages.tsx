import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CodeXml,
  type LucideIcon,
} from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'
import type { loadLearnLibrary, loadLearnSubject } from './catalog'
import { PerceptronFigure } from './experiments/perceptron-figure'

type Library = Awaited<ReturnType<typeof loadLearnLibrary>>
type Subject = NonNullable<Awaited<ReturnType<typeof loadLearnSubject>>>

const subjectIcons: Record<string, LucideIcon> = {
  'machine-learning': BrainCircuit,
  'software-engineering': CodeXml,
}

export function LibraryPage({ featured, subjects }: Library) {
  return (
    <div className="learn-page">
      <section className="learn-library-intro" aria-labelledby="learn-title">
        <div className="learn-library-copy" data-page-reveal>
          <h1 id="learn-title" className="learn-title learn-library-title">
            Learn
          </h1>
          <p className="learn-lede">
            Explore machine learning, motion and software engineering through
            diagrams and small experiments.
          </p>
          {featured && (
            <div className="learn-featured">
              <h2>{featured.first.title}</h2>
              <p>{featured.first.summary}</p>
              <Link
                className="text-link"
                to="/learn/$subject/$lesson"
                params={{ subject: featured.slug, lesson: featured.first.slug }}
              >
                Open the lesson <ActionIcon icon={ArrowRight} />
              </Link>
            </div>
          )}
        </div>
        {featured?.first.experiment === 'perceptron-threshold' && (
          <PerceptronFigure />
        )}
      </section>
      <section className="learn-topic" aria-labelledby="learn-subjects">
        <h2 id="learn-subjects">Subjects</h2>
        <ul className="learn-rows">
          {subjects.map((subject) => {
            const Icon = subjectIcons[subject.slug] ?? BookOpen
            return (
              <li key={subject.slug}>
                <Link
                  className="learn-row learn-subject-row"
                  to="/learn/$subject"
                  params={{ subject: subject.slug }}
                >
                  <Icon
                    className="learn-row-icon"
                    aria-hidden="true"
                    strokeWidth={2.25}
                  />
                  <span>
                    <strong>{subject.title}</strong>
                    <span>{subject.summary}</span>
                  </span>
                  <ArrowRight
                    className="learn-row-arrow"
                    aria-hidden="true"
                    strokeWidth={2.5}
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

export function SubjectPage({ slug, title, summary, topics }: Subject) {
  return (
    <div className="learn-page">
      <nav className="learn-breadcrumb" aria-label="Breadcrumb">
        <Link to="/learn" activeOptions={{ exact: true }}>
          Learn
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>
      <header className="learn-subject-header" data-page-reveal>
        <h1 className="learn-title learn-subject-title">{title}</h1>
        <p className="learn-lede">{summary}</p>
      </header>
      {topics.map((topic) => (
        <section
          key={topic.slug}
          className="learn-topic"
          aria-labelledby={topic.slug}
        >
          <h2 id={topic.slug}>{topic.title}</h2>
          <ol className="learn-rows">
            {topic.lessons.map((lesson) => (
              <li key={lesson.slug}>
                <Link
                  className="learn-row"
                  to="/learn/$subject/$lesson"
                  params={{ subject: slug, lesson: lesson.slug }}
                >
                  <span>
                    <strong>{lesson.title}</strong>
                    <span>{lesson.summary}</span>
                  </span>
                  <ArrowRight
                    className="learn-row-arrow"
                    aria-hidden="true"
                    strokeWidth={2.5}
                  />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
