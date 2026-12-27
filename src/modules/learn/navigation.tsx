import { Fragment, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Ellipsis } from 'lucide-react'

type SubjectLink = { slug: string; title: string }
type PathLink = { key: string; title: string }

export function LearnPathLink({
  subject,
  path,
  className,
  children,
}: {
  subject: string
  path: PathLink
  className?: string
  children?: ReactNode
}) {
  return (
    <Link
      to="/learn/$subject/topics/$"
      params={{ subject, _splat: path.key }}
      className={className}
      activeOptions={{ exact: true }}
    >
      {children ?? path.title}
    </Link>
  )
}

export function LearnBreadcrumb({
  subject,
  paths = [],
  current,
}: {
  subject?: SubjectLink
  paths?: PathLink[]
  current: string
}) {
  const root = (
    <Link to="/learn" activeOptions={{ exact: true }}>
      Learn
    </Link>
  )
  const ancestors = subject
    ? [
        {
          key: 'subject',
          link: (
            <Link
              to="/learn/$subject"
              params={{ subject: subject.slug }}
              activeOptions={{ exact: true }}
            >
              {subject.title}
            </Link>
          ),
        },
        ...paths.map((path) => ({
          key: path.key,
          link: <LearnPathLink subject={subject.slug} path={path} />,
        })),
      ]
    : []
  const trail = [{ key: 'learn', link: root }, ...ancestors]
  const parent = trail[trail.length - 1]
  const hidden = trail.slice(0, -1)

  return (
    <nav className="learn-breadcrumb" aria-label="Breadcrumb">
      <div className="learn-breadcrumb-full">
        {trail.map(({ key, link }) => (
          <Fragment key={key}>
            {link}
            <span aria-hidden="true">/</span>
          </Fragment>
        ))}
        <span aria-current="page">{current}</span>
      </div>
      <div className="learn-breadcrumb-compact">
        {hidden.length > 0 && (
          <>
            <details className="learn-ancestors">
              <summary aria-label="Show ancestor pages">
                <Ellipsis size={20} aria-hidden="true" />
              </summary>
              <ol>
                {hidden.map(({ key, link }) => (
                  <li key={key}>{link}</li>
                ))}
              </ol>
            </details>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span className="learn-breadcrumb-parent">{parent.link}</span>
        {!subject && <span aria-hidden="true">/</span>}
        <span
          className={subject ? 'sr-only' : 'learn-breadcrumb-current'}
          aria-current="page"
        >
          {current}
        </span>
      </div>
    </nav>
  )
}
