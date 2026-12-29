import { z } from 'zod'
import { animationAndPhysics } from '@/content/learn/animation-and-physics/subject'
import { robotics } from '@/content/learn/robotics/subject'
import { machineLearning } from '@/content/learn/machine-learning/subject'
import { softwareEngineering } from '@/content/learn/software-engineering/subject'
import { learnExperimentIds } from './experiments/ids'

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const label = z.string().trim().min(1)
const pathKey = slugSchema.or(
  z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*$/),
)
export const lessonSchema = z
  .object({
    slug: slugSchema,
    title: label,
    summary: label,
    introduction: label,
    difficulty: z.enum(['introductory', 'intermediate', 'advanced']),
    status: z.enum(['draft', 'published']),
    experiments: z.array(z.enum(learnExperimentIds)).default([]),
    body: z
      .array(z.object({ html: label, marker: z.string().nullable() }))
      .min(1),
  })
  .transform(({ experiments, body, ...lesson }, ctx) => {
    if (lesson.status === 'published' && !experiments.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['experiments'],
        message: 'Published lesson requires an experiment: ' + lesson.slug,
      })
      return z.NEVER
    }
    const markers = body.flatMap(({ marker }) =>
      marker === null ? [] : [marker],
    )
    const implicit = experiments.length === 1 && markers.length === 0
    if (
      new Set(experiments).size !== experiments.length ||
      (!implicit &&
        (markers.length !== experiments.length ||
          markers.some(
            (marker, i) =>
              marker !== experiments[i] && !(i === 0 && marker === ''),
          ))) ||
      body.at(-1)?.marker !== null
    ) {
      ctx.addIssue({
        code: 'custom',
        message:
          'Expected unique experiment placements in catalog order for ' +
          lesson.slug,
      })
      return z.NEVER
    }
    const labs = experiments.map((id, i) => ({
      id,
      anchor: i === 0 ? 'experiment' : 'experiment-' + id,
    }))
    for (const lab of labs) {
      if (body.some(({ html }) => html.includes('id="' + lab.anchor + '"'))) {
        ctx.addIssue({
          code: 'custom',
          message: 'Duplicate anchor ' + lab.anchor + ' in ' + lesson.slug,
        })
        return z.NEVER
      }
    }
    const blocks = body.map(({ html }, index) => ({
      html,
      lab: implicit ? null : (labs[index] ?? null),
    }))
    if (implicit) blocks.unshift({ html: '', lab: labs[0] })
    return { ...lesson, body: blocks }
  })
const pathSchema = z.object({
  slug: slugSchema,
  title: label,
  summary: label,
  lessons: z.array(lessonSchema).default([]),
  sections: z
    .array(z.object({ title: label, lessons: z.array(lessonSchema) }))
    .default([]),
  nextPath: pathKey.optional(),
})
const subjectSchema = z.object({
  slug: slugSchema,
  title: label,
  summary: label,
  paths: z.array(pathSchema.extend({ paths: z.array(pathSchema).default([]) })),
})

function requireUnique(labels: string[], description: string) {
  if (new Set(labels).size !== labels.length)
    throw new Error(`Duplicate Learn entry in ${description}`)
}

type Path = z.infer<typeof pathSchema>
type Lesson = z.infer<typeof lessonSchema>

function indexPath(path: Path, parent?: string) {
  const key = parent ? `${parent}/${path.slug}` : path.slug
  requireUnique(
    path.sections.map((section) => section.title),
    key,
  )
  return {
    key,
    parent,
    title: path.title,
    summary: path.summary,
    nextPath: path.nextPath,
    sections: [{ title: null, lessons: path.lessons }, ...path.sections],
  }
}

function indexSubject({ paths, ...subject }: z.infer<typeof subjectSchema>) {
  const entries = paths.flatMap((path) => [
    indexPath(path),
    ...path.paths.map((child) => indexPath(child, path.slug)),
  ])
  requireUnique(
    entries.map((path) => path.key),
    subject.slug,
  )
  const allLessons = entries.flatMap((path) =>
    path.sections.flatMap((section) => section.lessons),
  )
  requireUnique(
    allLessons.map((lesson) => lesson.slug),
    subject.slug,
  )
  if (allLessons.some((lesson) => lesson.slug === 'topics'))
    throw new Error(`Reserved Learn lesson slug 'topics' in ${subject.slug}`)

  const keys = new Set(entries.map((path) => path.key))
  for (const path of entries) {
    if (
      path.nextPath &&
      (path.nextPath === path.key || !keys.has(path.nextPath))
    )
      throw new Error(
        `Invalid Learn follow-on path in ${subject.slug}/${path.key}`,
      )
  }

  return {
    ...subject,
    paths: entries
      .map((path) => ({
        ...path,
        sections: path.sections
          .map(({ title, lessons }) => ({
            title,
            lessons: lessons.filter((lesson) => lesson.status === 'published'),
          }))
          .filter((section) => section.lessons.length > 0),
      }))
      .filter(
        (path, _, published) =>
          path.sections.length > 0 ||
          published.some(
            (child) => child.parent === path.key && child.sections.length > 0,
          ),
      ),
  }
}

const catalog = z
  .array(subjectSchema)
  .parse([machineLearning, softwareEngineering, animationAndPhysics, robotics])
requireUnique(
  catalog.map((subject) => subject.slug),
  'subjects',
)

export const subjects = catalog
  .map(indexSubject)
  .filter((subject) => subject.paths.length)

export type LearnSubject = (typeof subjects)[number]
export type LearnPath = LearnSubject['paths'][number]

export function pathLink({ key, title, summary }: LearnPath) {
  return { key, title, summary }
}

export function lessonLink({ slug, title, summary }: Lesson) {
  return { slug, title, summary }
}

export function subjectPaths(subject: LearnSubject, parent?: string) {
  return subject.paths.filter((path) => path.parent === parent)
}

export function parentPaths(subject: LearnSubject, path: LearnPath) {
  return subjectPaths(subject)
    .filter((entry) => entry.key === path.parent)
    .map(pathLink)
}

export function lessonSections(path: LearnPath) {
  return path.sections.map(({ title, lessons }) => ({
    title,
    lessons: lessons.map(lessonLink),
  }))
}
