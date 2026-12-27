import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import {
  lessonLink,
  lessonSections,
  parentPaths,
  pathLink,
  subjectPaths,
  subjects,
} from './catalog.server'

export const loadLearnLibrary = createServerFn({ method: 'GET' }).handler(
  () => ({
    subjects: subjects.map(({ slug, title, summary }) => ({
      slug,
      title,
      summary,
    })),
  }),
)

export const loadLearnSubject = createServerFn({ method: 'GET' })
  .validator(z.object({ subject: z.string() }))
  .handler(({ data }) => {
    const subject = subjects.find(({ slug }) => slug === data.subject)
    if (!subject) return null
    const { slug, title, summary } = subject
    return { slug, title, summary, paths: subjectPaths(subject).map(pathLink) }
  })

export const loadLearnPath = createServerFn({ method: 'GET' })
  .validator(z.object({ subject: z.string(), path: z.string() }))
  .handler(({ data }) => {
    const subject = subjects.find(({ slug }) => slug === data.subject)
    if (!subject) return null
    const path = subject.paths.find(({ key }) => key === data.path)
    if (!path) return null
    return {
      ...pathLink(path),
      subject: { slug: subject.slug, title: subject.title },
      ancestors: parentPaths(subject, path),
      paths: subjectPaths(subject, path.key).map(pathLink),
      sections: lessonSections(path),
    }
  })

export const loadLearnLesson = createServerFn({ method: 'GET' })
  .validator(z.object({ subject: z.string(), lesson: z.string() }))
  .handler(({ data }) => {
    const subject = subjects.find(({ slug }) => slug === data.subject)
    if (!subject) return null
    for (const path of subject.paths) {
      const lessons = path.sections.flatMap((section) => section.lessons)
      const index = lessons.findIndex(({ slug }) => slug === data.lesson)
      if (index < 0) continue
      const followOn = subject.paths.find(({ key }) => key === path.nextPath)
      return {
        subject: { slug: subject.slug, title: subject.title },
        path: pathLink(path),
        ancestors: parentPaths(subject, path),
        lesson: lessons[index],
        navigation: lessonSections(path),
        previous: index > 0 ? lessonLink(lessons[index - 1]) : null,
        next:
          index + 1 < lessons.length ? lessonLink(lessons[index + 1]) : null,
        followOn: followOn ? pathLink(followOn) : null,
      }
    }
    return null
  })
