import { ArrowUpRight } from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'
import { WorkModel } from '@/components/work-model'
import { featureArt } from '@/lib/work-model-config'
import { LearnClosing } from './learn-closing'
import { LearnBreadcrumb } from './navigation'
import { OverviewHeader } from './pages'
import { resources } from './resources'

const recommendations = [
  {
    id: 'database-school',
    topic: 'Databases',
    name: 'Database School',
    url: 'https://databaseschool.com/',
    question:
      'A query that took milliseconds now takes two seconds. Would another index help?',
    description:
      'Aaron Francis teaches SQL, indexing and query analysis. Bring a slow query from your own app and compare its execution plan before and after adding an index.',
    art: featureArt(
      'database',
      6.8,
      'A database stack beside a table with one row highlighted.',
    ),
  },
  {
    id: 'threejs-journey',
    topic: '3D graphics',
    name: 'Three.js Journey',
    url: 'https://threejs-journey.com/',
    question:
      'How do you take a model from Blender and make it respond to a pointer on a web page?',
    description:
      'Bruno Simon starts with a scene, a camera and a cube. Follow the lessons on materials, lighting and model loading to build a scene like the ones on this page.',
    art: featureArt(
      'geometry',
      6.8,
      'A blue cube, a gold ring and a faceted sphere on a turntable.',
    ),
  },
  {
    id: 'ai-hero',
    topic: 'AI coding agents',
    name: 'AI Hero',
    url: 'https://www.aihero.dev/',
    question:
      'You asked an agent for a small fix and got a dozen changed files. Where did the task grow?',
    description:
      'Matt Pocock shows how to turn an idea into a spec, split it into smaller tasks and review the code an agent writes. Try the workflow on one issue you already understand.',
    art: featureArt(
      'review',
      6.8,
      'A code editor with a check mark on a review badge.',
    ),
  },
]

export function ResourcesPage() {
  return (
    <>
      <div className="learn-page section-shell">
        <LearnBreadcrumb current={resources.title} />
        <OverviewHeader {...resources} />
      </div>
      {recommendations.map((item, index) => (
        <section
          key={item.id}
          id={item.id}
          className="marketing-section"
          aria-labelledby={item.id + '-heading'}
        >
          <div
            className={`section-shell guidance-section${index % 2 === 0 ? ' guidance-section--reverse' : ''}`}
          >
            <div className="grid justify-items-start gap-5" data-page-reveal>
              <p className="eyebrow">
                {String(index + 1).padStart(2, '0')} / {item.topic}
              </p>
              <h2 className="marketing-title" id={item.id + '-heading'}>
                {item.name}
              </h2>
              <p className="body-copy">{item.question}</p>
              <p className="body-copy">{item.description}</p>
            </div>
            <div className="home-feature-art" data-page-reveal>
              <WorkModel art={item.art} deferred />
              <a className="text-link transition-colors" href={item.url}>
                Visit {item.name} <ActionIcon icon={ArrowUpRight} />
              </a>
            </div>
          </div>
        </section>
      ))}
      <LearnClosing subject="resources" />
    </>
  )
}
