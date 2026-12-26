import './learn.css'
import { lazy, Suspense } from 'react'
import { Markdown } from '@tanstack/markdown/react'
import { ClientOnly, Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'
import type { loadLearnLesson } from './catalog'
import { PerceptronFigure, sampleScore } from './experiments/perceptron-figure'

const PerceptronControls = lazy(
  () => import('./experiments/perceptron-controls'),
)

export type LearnLessonData = NonNullable<
  Awaited<ReturnType<typeof loadLearnLesson>>
>

export function LessonPage({
  subject,
  lesson,
  navigation,
  previous,
  next,
}: LearnLessonData) {
  function lessonLinks() {
    return (
      <ul className="learn-lesson-links">
        {navigation.map((entry) => (
          <li key={entry.slug}>
            <Link
              to="/learn/$subject/$lesson"
              params={{ subject: subject.slug, lesson: entry.slug }}
              aria-current={entry.slug === lesson.slug ? 'page' : undefined}
            >
              {entry.title}
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="learn-page">
      <nav className="learn-breadcrumb" aria-label="Breadcrumb">
        <Link to="/learn">Learn</Link>
        <span aria-hidden="true">/</span>
        <Link to="/learn/$subject" params={{ subject: subject.slug }}>
          {subject.title}
        </Link>
      </nav>
      <details className="learn-mobile-lessons">
        <summary>
          Lessons in this subject <ChevronDown aria-hidden="true" size={16} />
        </summary>
        <nav aria-label="Lessons in this subject">{lessonLinks()}</nav>
      </details>
      <div className="learn-lesson-layout">
        <nav className="learn-lesson-rail" aria-label="Lessons in this subject">
          <p>In this subject</p>
          {lessonLinks()}
        </nav>
        <article className="learn-lesson">
          <header className="learn-lesson-header">
            <h1 className="learn-title">{lesson.title}</h1>
            <p className="learn-objective">{lesson.summary}</p>
            <p className="learn-prose">{lesson.introduction}</p>
          </header>
          {lesson.experiment === 'perceptron-threshold' && (
            <section
              aria-label="Perceptron threshold experiment"
              className="learn-experiment"
            >
              <ClientOnly fallback={<PerceptronFallback />}>
                <Suspense fallback={<PerceptronFallback />}>
                  <PerceptronControls />
                </Suspense>
              </ClientOnly>
            </section>
          )}
          <div className="learn-markdown">
            <Markdown>{lesson.body}</Markdown>
          </div>
          <nav className="learn-lesson-end" aria-label="Lesson navigation">
            <Link
              className="text-link"
              to={previous ? '/learn/$subject/$lesson' : '/learn/$subject'}
              params={
                previous
                  ? { subject: subject.slug, lesson: previous.slug }
                  : { subject: subject.slug }
              }
            >
              <ArrowLeft aria-hidden="true" size={17} />{' '}
              {previous?.title ?? subject.title}
            </Link>
            {next && (
              <Link
                className="text-link"
                to="/learn/$subject/$lesson"
                params={{ subject: subject.slug, lesson: next.slug }}
              >
                {next.title} <ActionIcon icon={ArrowRight} />
              </Link>
            )}
          </nav>
        </article>
      </div>
    </div>
  )
}

function PerceptronFallback() {
  return (
    <>
      <PerceptronFigure />
      <p className="learn-static-result">
        At threshold 0.50, Sample A scores {sampleScore.toFixed(2)} and belongs
        to class 1. At threshold 0.65, the same sample belongs to class 0.
      </p>
    </>
  )
}
