import { resources } from './resources'
import { LearnClosing } from './learn-closing'
import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { SubjectCarousel } from './subject-carousel'
import { SubjectSymbol } from './subject-symbol'
import type {
  loadLearnLibrary,
  loadLearnPath,
  loadLearnSubject,
} from './catalog'
import { LearnBreadcrumb, LearnPathLink } from './navigation'

type Library = Awaited<ReturnType<typeof loadLearnLibrary>>
type Subject = NonNullable<Awaited<ReturnType<typeof loadLearnSubject>>>
type Path = NonNullable<Awaited<ReturnType<typeof loadLearnPath>>>

function RowLabel({
  entry,
}: {
  entry: { title: string; summary: string } & (
    | { key: string }
    | { slug: string }
  )
}) {
  const { title, summary } = entry
  return (
    <>
      <SubjectSymbol subject={'key' in entry ? entry.key : entry.slug} />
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
    <>
      <div className="learn-page section-shell">
        <header className="learn-library-intro">
          <h1 data-page-reveal className="learn-title learn-library-title">
            Learn
          </h1>
          <p className="learn-lede">
            Explore engineering concepts through interactive experiments.
          </p>
        </header>
        <SubjectCarousel subjects={subjects} />
        <section className="learn-topic" aria-labelledby="learn-subjects">
          <h2 id="learn-subjects">Subjects</h2>
          <ul className="learn-rows">
            {subjects.map((subject) => (
              <li data-page-reveal key={subject.slug}>
                <Link
                  className="learn-row"
                  to="/learn/$subject"
                  params={{ subject: subject.slug }}
                >
                  <RowLabel entry={subject} />
                </Link>
              </li>
            ))}
            <li data-page-reveal>
              <Link className="learn-row" to="/learn/resources">
                <RowLabel entry={resources} />
              </Link>
            </li>
          </ul>
        </section>
      </div>
      <LearnClosing subject="machine-learning" />
    </>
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
          <li data-page-reveal key={path.key}>
            <LearnPathLink className="learn-row" subject={subject} path={path}>
              <RowLabel entry={path} />
            </LearnPathLink>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function OverviewHeader({
  title,
  summary,
}: {
  title: string
  summary: string
}) {
  return (
    <header className="learn-subject-header">
      <h1 data-page-reveal className="learn-title learn-subject-title">
        {title}
      </h1>
      <p className="learn-lede">{summary}</p>
    </header>
  )
}

export function SubjectPage({ slug, title, summary, paths }: Subject) {
  return (
    <>
      <div className="learn-page section-shell">
        <LearnBreadcrumb current={title} />
        <OverviewHeader title={title} summary={summary} />
        <PathRows subject={slug} paths={paths} />
      </div>
      <LearnClosing subject={slug} entry={paths[0]} />
    </>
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
    <>
      <div className="learn-page section-shell">
        <LearnBreadcrumb current={title} subject={subject} paths={ancestors} />
        <OverviewHeader title={title} summary={summary} />
        {sections.map((section) => (
          <section key={section.title ?? ''} className="learn-topic">
            <h2>{section.title ?? 'Lessons'}</h2>
            <ol className="learn-rows">
              {section.lessons.map((lesson) => (
                <li data-page-reveal key={lesson.slug}>
                  <Link
                    className="learn-row"
                    to="/learn/$subject/$lesson"
                    params={{ subject: subject.slug, lesson: lesson.slug }}
                  >
                    <RowLabel entry={lesson} />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
        {paths.length > 0 && <PathRows subject={subject.slug} paths={paths} />}
      </div>
      <LearnClosing
        subject={subject.slug}
        entry={sections[0]?.lessons[0] ?? paths[0]}
      />
    </>
  )
}
