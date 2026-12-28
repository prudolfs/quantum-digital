import { useId } from 'react'
import { LearnClosing } from './learn-closing'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, ChevronDown, LibraryBig } from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'
import type { loadLearnLesson } from './catalog'
import { LessonExperiment } from './experiments/experiment'
import { LearnBreadcrumb, LearnPathLink } from './navigation'

export type LearnLessonData = NonNullable<
  Awaited<ReturnType<typeof loadLearnLesson>>
>

function LessonLinks({
  subject,
  lesson,
  navigation,
}: Pick<LearnLessonData, 'subject' | 'lesson' | 'navigation'>) {
  const group = useId()
  return navigation.map((section) => {
    const active = section.lessons.some((entry) => entry.slug === lesson.slug)
    const links = (
      <ul className="learn-lesson-links">
        {section.lessons.map((entry) => (
          <li key={entry.slug}>
            <Link
              to="/learn/$subject/$lesson"
              params={{ subject: subject.slug, lesson: entry.slug }}
              activeOptions={{ exact: true }}
            >
              {entry.title}
            </Link>
          </li>
        ))}
      </ul>
    )
    if (!section.title) return <div key="lessons">{links}</div>
    return (
      <details
        name={group}
        className="learn-rail-section"
        key={section.title}
        open={active}
      >
        <summary>
          {section.title}
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        {links}
      </details>
    )
  })
}

function followActiveLesson(list: HTMLDivElement | null) {
  const active = list?.querySelector('[aria-current="page"]')
  if (!list || !active) return
  const observer = new ResizeObserver(() => {
    if (!list.clientHeight || !active.getClientRects().length) return
    const viewport = list.getBoundingClientRect()
    const current = active.getBoundingClientRect()
    if (current.bottom > viewport.bottom)
      list.scrollTop += current.bottom - viewport.bottom
    else if (current.top < viewport.top)
      list.scrollTop -= viewport.top - current.top
  })
  observer.observe(list)
  return () => observer.disconnect()
}

export function LessonPage({
  subject,
  path,
  ancestors,
  lesson,
  navigation,
  previous,
  next,
  followOn,
}: LearnLessonData) {
  const navLabel = `Lessons in ${path.title}`
  const links = (
    <LessonLinks key={lesson.slug} {...{ subject, lesson, navigation }} />
  )
  return (
    <>
      <div className="learn-page section-shell">
        <LearnBreadcrumb
          current={lesson.title}
          subject={subject}
          paths={[...ancestors, path]}
        />
        <details className="learn-mobile-lessons" key={lesson.slug}>
          <summary>
            {navLabel} <ChevronDown aria-hidden="true" size={16} />
          </summary>
          <nav aria-label={navLabel}>{links}</nav>
        </details>
        <div className="learn-lesson-layout">
          <nav className="learn-lesson-rail" aria-label={navLabel}>
            <LearnPathLink
              className="learn-rail-overview"
              subject={subject.slug}
              path={path}
            >
              <LibraryBig size={18} aria-hidden="true" />
              <span>{path.title}</span>
            </LearnPathLink>
            <div
              className="learn-rail-scroll"
              key={lesson.slug}
              ref={followActiveLesson}
            >
              {links}
            </div>
          </nav>
          <article className="learn-lesson">
            <header className="learn-lesson-header">
              <h1 data-page-reveal className="learn-title">
                {lesson.title}
              </h1>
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
              <LessonExperiment
                key={lesson.experiment}
                id={lesson.experiment}
              />
            )}
            <div
              className="learn-markdown"
              dangerouslySetInnerHTML={{ __html: lesson.body.bodyHtml }}
            />
            <nav className="learn-lesson-end" aria-label="Lesson navigation">
              {previous ? (
                <Link
                  className="learn-lesson-link"
                  to="/learn/$subject/$lesson"
                  params={{ subject: subject.slug, lesson: previous.slug }}
                >
                  <ActionIcon icon={ArrowLeft} />
                  <span>{previous.title}</span>
                </Link>
              ) : (
                <LearnPathLink
                  className="learn-lesson-link"
                  subject={subject.slug}
                  path={path}
                >
                  <ActionIcon icon={ArrowLeft} />
                  <span>{path.title} overview</span>
                </LearnPathLink>
              )}
              {next ? (
                <Link
                  className="learn-lesson-link learn-lesson-link-next"
                  to="/learn/$subject/$lesson"
                  params={{ subject: subject.slug, lesson: next.slug }}
                >
                  <span>{next.title}</span>
                  <ActionIcon icon={ArrowRight} />
                </Link>
              ) : followOn ? (
                <LearnPathLink
                  className="learn-lesson-link learn-lesson-link-next"
                  subject={subject.slug}
                  path={followOn}
                >
                  <span>{followOn.title}</span>
                  <ActionIcon icon={ArrowRight} />
                </LearnPathLink>
              ) : (
                previous && (
                  <LearnPathLink
                    className="learn-lesson-link learn-lesson-link-next"
                    subject={subject.slug}
                    path={path}
                  >
                    <span>{path.title} overview</span>
                    <ActionIcon icon={ArrowRight} />
                  </LearnPathLink>
                )
              )}
            </nav>
          </article>
        </div>
      </div>
      <LearnClosing
        subject={subject.slug}
        lesson={{
          slug: lesson.slug,
          path: path.key,
          previous: previous?.slug,
          next: next?.slug,
        }}
      />
    </>
  )
}
