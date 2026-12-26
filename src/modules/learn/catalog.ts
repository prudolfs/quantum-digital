import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { lessonLink, publishedTopics, subjects } from './catalog.server'

export const loadLearnLibrary = createServerFn({ method: 'GET' }).handler(
  () => {
    const listing = subjects.flatMap((subject) => {
      const { slug, title, summary } = subject
      const first = publishedTopics(subject)[0]?.lessons[0]
      return first
        ? [
            {
              slug,
              title,
              summary,
              first: { ...lessonLink(first), experiment: first.experiment },
            },
          ]
        : []
    })
    return { subjects: listing, featured: listing[0] ?? null }
  },
)

export const loadLearnSubject = createServerFn({ method: 'GET' })
  .validator(z.object({ subject: z.string() }))
  .handler(({ data }) => {
    const subject = subjects.find(({ slug }) => slug === data.subject)
    if (!subject) return null
    const topics = publishedTopics(subject).map(({ lessons, ...topic }) => ({
      ...topic,
      lessons: lessons.map(lessonLink),
    }))
    return topics.length
      ? {
          slug: subject.slug,
          title: subject.title,
          summary: subject.summary,
          topics,
        }
      : null
  })

export const loadLearnLesson = createServerFn({ method: 'GET' })
  .validator(z.object({ subject: z.string(), lesson: z.string() }))
  .handler(({ data }) => {
    const subject = subjects.find(({ slug }) => slug === data.subject)
    if (!subject) return null
    const lessons = publishedTopics(subject).flatMap((topic) => topic.lessons)
    const index = lessons.findIndex(({ slug }) => slug === data.lesson)
    if (index < 0) return null
    return {
      subject: { slug: subject.slug, title: subject.title },
      lesson: lessons[index],
      navigation: lessons.map(lessonLink),
      previous: index > 0 ? lessonLink(lessons[index - 1]) : null,
      next: index + 1 < lessons.length ? lessonLink(lessons[index + 1]) : null,
    }
  })
