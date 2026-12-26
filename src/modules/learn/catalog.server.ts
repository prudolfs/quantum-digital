import { z } from 'zod'
import { machineLearning } from '@/content/learn/machine-learning/subject'
import { softwareEngineering } from '@/content/learn/software-engineering/subject'
import { learnExperimentIds } from './experiments/ids'

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const label = z.string().trim().min(1)
const lessonSchema = z.object({
  slug: slugSchema,
  title: label,
  summary: label,
  introduction: label,
  difficulty: z.enum(['introductory', 'intermediate', 'advanced']),
  status: z.enum(['draft', 'published']),
  experiment: z.enum(learnExperimentIds).optional(),
  body: z.object({ openingHtml: label.nullable(), bodyHtml: label }),
})
const subjectSchema = z.object({
  slug: slugSchema,
  title: label,
  summary: label,
  topics: z.array(
    z.object({
      slug: slugSchema,
      title: label,
      lessons: z.array(lessonSchema),
    }),
  ),
})

function requireUniqueSlugs<T extends { slug: string }>(
  entries: T[],
  description: string,
) {
  if (new Set(entries.map((entry) => entry.slug)).size !== entries.length)
    throw new Error(`Duplicate Learn slug in ${description}`)
}

export const subjects = z
  .array(subjectSchema)
  .parse([machineLearning, softwareEngineering])
requireUniqueSlugs(subjects, 'subjects')
for (const subject of subjects) {
  requireUniqueSlugs(subject.topics, subject.slug)
  requireUniqueSlugs(
    subject.topics.flatMap((topic) => topic.lessons),
    subject.slug,
  )
}

export function lessonLink({
  slug,
  title,
  summary,
}: z.infer<typeof lessonSchema>) {
  return { slug, title, summary }
}

export function publishedTopics(subject: z.infer<typeof subjectSchema>) {
  return subject.topics
    .map(({ slug, title, lessons }) => ({
      slug,
      title,
      lessons: lessons.filter((lesson) => lesson.status === 'published'),
    }))
    .filter((topic) => topic.lessons.length > 0)
}
