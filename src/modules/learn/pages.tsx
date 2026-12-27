import { useRef, useState, type Touch, type TouchEvent } from 'react'
import { Link, useHydrated } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CodeXml,
  Boxes,
  MoveRight,
  type LucideIcon,
} from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'
import { Button } from '@/components/ui/button'
import type {
  loadLearnLibrary,
  loadLearnPath,
  loadLearnSubject,
} from './catalog'
import { buildMotionRun } from './experiments/motion-model'
import { MotionTracks } from './experiments/motion-tracks'
import { PerceptronFigure } from './experiments/perceptron-figure'
import { LearnBreadcrumb, LearnPathLink } from './navigation'

type Library = Awaited<ReturnType<typeof loadLearnLibrary>>
type Subject = NonNullable<Awaited<ReturnType<typeof loadLearnSubject>>>
type Path = NonNullable<Awaited<ReturnType<typeof loadLearnPath>>>

const subjectIcons: Record<string, LucideIcon> = {
  'machine-learning': BrainCircuit,
  'software-engineering': CodeXml,
  'animation-and-physics': MoveRight,
}

function SubjectVisual({ subject }: { subject: string }) {
  if (subject === 'machine-learning') return <PerceptronFigure />
  if (subject === 'animation-and-physics') {
    const sample = buildMotionRun(30, 20)[60]
    return (
      <figure className="learn-figure learn-motion-hero">
        <figcaption className="learn-figure-heading">
          After two seconds at 30 FPS
        </figcaption>
        <MotionTracks sample={sample} />
        <p className="learn-lab-message">
          Frame-based update: 30 units. Elapsed-time update: 80 units.
        </p>
      </figure>
    )
  }
  if (subject !== 'software-engineering') return null

  return (
    <figure className="learn-figure learn-hero-system">
      <figcaption className="learn-figure-heading">
        One ordering rule, three callers
      </figcaption>
      <div className="learn-hero-callers">
        <span>Library page</span>
        <span>Lesson rail</span>
        <span>Sitemap</span>
      </div>
      <span className="learn-hero-connection" aria-hidden="true" />
      <div className="learn-hero-owner">
        <Boxes size={22} aria-hidden="true" />
        <span>Lesson catalog</span>
      </div>
    </figure>
  )
}

function SubjectCarousel({ subjects }: Library) {
  const hydrated = useHydrated()
  const [index, setIndex] = useState(0)
  const touchStart = useRef<Touch | null>(null)
  const subject = subjects[index]
  if (!subject) return null

  function advance(direction: number) {
    setIndex(
      (current) => (current + direction + subjects.length) % subjects.length,
    )
  }

  function swipe(event: TouchEvent) {
    const start = touchStart.current
    touchStart.current = null
    if (!start) return
    const end = event.changedTouches[0]
    if (!end || end.identifier !== start.identifier) return
    const dx = end.clientX - start.clientX
    const dy = end.clientY - start.clientY
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5)
      advance(dx < 0 ? 1 : -1)
  }

  return (
    <section
      className="learn-carousel"
      aria-label="Explore Learn subjects"
      aria-roledescription="carousel"
      onTouchStart={(event) => {
        touchStart.current =
          event.touches.length === 1 ? event.touches[0] : null
      }}
      onTouchCancel={() => {
        touchStart.current = null
      }}
      onTouchEnd={swipe}
    >
      <div className="learn-carousel-frame">
        {subjects.map((entry, position) => {
          const Icon = subjectIcons[entry.slug] ?? BookOpen
          const active = position === index
          return (
            <div
              key={entry.slug}
              className="learn-carousel-slide"
              data-active={active}
              inert={!active}
              role="group"
              aria-roledescription="slide"
              aria-label={`${position + 1} of ${subjects.length}`}
            >
              <div className="learn-carousel-copy">
                <h2>
                  <Icon aria-hidden="true" />
                  {entry.title}
                </h2>
                <p>{entry.summary}</p>
                <Link
                  className="text-link"
                  to="/learn/$subject"
                  params={{ subject: entry.slug }}
                >
                  Explore {entry.title} <ActionIcon icon={ArrowRight} />
                </Link>
              </div>
              <SubjectVisual subject={entry.slug} />
            </div>
          )
        })}
      </div>
      {subjects.length > 1 && (
        <div className="learn-carousel-controls">
          <Button
            aria-label="Previous subject"
            variant="outline"
            size="icon"
            disabled={!hydrated}
            onClick={() => advance(-1)}
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          <span aria-hidden="true">
            {index + 1} / {subjects.length}
          </span>
          <Button
            aria-label="Next subject"
            variant="outline"
            size="icon"
            disabled={!hydrated}
            onClick={() => advance(1)}
          >
            <ArrowRight aria-hidden="true" />
          </Button>
          <span className="sr-only" role="status">
            {subject.title}, subject {index + 1} of {subjects.length}
          </span>
        </div>
      )}
    </section>
  )
}

function RowLabel({ title, summary }: { title: string; summary: string }) {
  return (
    <>
      <span>
        <strong>{title}</strong>
        <span>{summary}</span>
      </span>
      <ArrowRight
        className="learn-row-arrow"
        aria-hidden="true"
        strokeWidth={2.5}
      />
    </>
  )
}

export function LibraryPage({ subjects }: Library) {
  return (
    <div className="learn-page">
      <header className="learn-library-intro">
        <h1 className="learn-title learn-library-title">Learn</h1>
        <p className="learn-lede">
          Explore engineering concepts through diagrams and small experiments.
        </p>
      </header>
      <SubjectCarousel subjects={subjects} />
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
                  <RowLabel {...subject} />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

function PathRows({
  subject,
  paths,
}: {
  subject: string
  paths: Subject['paths']
}) {
  return (
    <section className="learn-topic" aria-labelledby="learn-paths">
      <h2 id="learn-paths">Learning paths</h2>
      <ul className="learn-rows">
        {paths.map((path) => (
          <li key={path.key}>
            <LearnPathLink className="learn-row" subject={subject} path={path}>
              <RowLabel {...path} />
            </LearnPathLink>
          </li>
        ))}
      </ul>
    </section>
  )
}

function OverviewHeader({
  title,
  summary,
}: {
  title: string
  summary: string
}) {
  return (
    <header className="learn-subject-header">
      <h1 className="learn-title learn-subject-title">{title}</h1>
      <p className="learn-lede">{summary}</p>
    </header>
  )
}

export function SubjectPage({ slug, title, summary, paths }: Subject) {
  return (
    <div className="learn-page">
      <LearnBreadcrumb current={title} />
      <OverviewHeader title={title} summary={summary} />
      <PathRows subject={slug} paths={paths} />
    </div>
  )
}

export function PathPage({
  title,
  summary,
  subject,
  ancestors,
  paths,
  sections,
}: Path) {
  return (
    <div className="learn-page">
      <LearnBreadcrumb current={title} subject={subject} paths={ancestors} />
      <OverviewHeader title={title} summary={summary} />
      {sections.map((section) => (
        <section key={section.title ?? ''} className="learn-topic">
          <h2>{section.title ?? 'Lessons'}</h2>
          <ol className="learn-rows">
            {section.lessons.map((lesson) => (
              <li key={lesson.slug}>
                <Link
                  className="learn-row"
                  to="/learn/$subject/$lesson"
                  params={{ subject: subject.slug, lesson: lesson.slug }}
                >
                  <RowLabel {...lesson} />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
      {paths.length > 0 && <PathRows subject={subject.slug} paths={paths} />}
    </div>
  )
}
