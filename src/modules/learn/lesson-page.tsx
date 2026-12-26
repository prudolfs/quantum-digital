import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'
import type { loadLearnLesson } from './catalog'
import { LessonExperiment } from './experiments/experiment'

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
        <Link to="/learn" activeOptions={{ exact: true }}>
          Learn
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to="/learn/$subject"
          params={{ subject: subject.slug }}
          activeOptions={{ exact: true }}
        >
          {subject.title}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{lesson.title}</span>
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
          {lesson.body.openingHtml && (
            <div
              className="learn-markdown learn-opening"
              dangerouslySetInnerHTML={{ __html: lesson.body.openingHtml }}
            />
          )}
          {lesson.experiment && (
            <LessonExperiment key={lesson.experiment} id={lesson.experiment} />
          )}
          <div
            className="learn-markdown"
            dangerouslySetInnerHTML={{ __html: lesson.body.bodyHtml }}
          />
          <nav className="learn-lesson-end" aria-label="Lesson navigation">
            <Link
              className="learn-lesson-link"
              to={previous ? '/learn/$subject/$lesson' : '/learn/$subject'}
              params={
                previous
                  ? { subject: subject.slug, lesson: previous.slug }
                  : { subject: subject.slug }
              }
            >
              <ActionIcon icon={ArrowLeft} />
              <span>{previous?.title ?? subject.title}</span>
            </Link>
            {next && (
              <Link
                className="learn-lesson-link learn-lesson-link-next"
                to="/learn/$subject/$lesson"
                params={{ subject: subject.slug, lesson: next.slug }}
              >
                <span>{next.title}</span>
                <ActionIcon icon={ArrowRight} />
              </Link>
            )}
          </nav>
        </article>
      </div>
    </div>
  )
}
