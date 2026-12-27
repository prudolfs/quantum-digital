import { expect, test, vi } from 'vitest'

vi.mock('@/content/learn/machine-learning/subject', () => {
  const lesson = {
    title: 'A lesson',
    summary: 'A summary',
    introduction: 'An introduction',
    difficulty: 'introductory',
    body: { openingHtml: null, bodyHtml: '<p>Lesson</p>' },
  }
  return {
    machineLearning: {
      slug: 'fixture',
      title: 'Fixture',
      summary: 'A catalog for testing publication rules',
      paths: [
        {
          slug: 'area',
          title: 'Area',
          summary: 'Contains a visible nested path',
          paths: [
            {
              slug: 'visible',
              title: 'Visible',
              summary: 'Contains two sections and a draft',
              sections: [
                {
                  title: 'Basics',
                  lessons: [{ ...lesson, slug: 'one', status: 'published' }],
                },
                {
                  title: 'Practice',
                  lessons: [
                    { ...lesson, slug: 'two', status: 'published' },
                    { ...lesson, slug: 'draft', status: 'draft' },
                  ],
                },
              ],
            },
            {
              slug: 'private-child',
              title: 'Private child',
              summary: 'Contains only a draft',
              lessons: [{ ...lesson, slug: 'child-draft', status: 'draft' }],
            },
          ],
        },
        {
          slug: 'private-area',
          title: 'Private area',
          summary: 'Contains a draft-only nested path',
          paths: [
            {
              slug: 'nested-draft-path',
              title: 'Nested draft path',
              summary: 'Contains only a draft',
              lessons: [{ ...lesson, slug: 'nested-draft', status: 'draft' }],
            },
          ],
        },
      ],
    },
  }
})
vi.mock('@/content/learn/software-engineering/subject', () => ({
  softwareEngineering: {
    slug: 'empty-subject',
    title: 'Empty subject',
    summary: 'Contains no published lessons',
    paths: [],
  },
}))

vi.mock('@/content/learn/animation-and-physics/subject', () => ({
  animationAndPhysics: {
    slug: 'empty-motion-subject',
    title: 'Empty motion subject',
    summary: 'Contains no published lessons',
    paths: [],
  },
}))

import {
  lessonSections,
  parentPaths,
  subjectPaths,
  subjects,
} from './catalog.server'

test('only published lessons and their ancestors appear in the catalog', () => {
  expect(subjects.map(({ slug }) => slug)).toEqual(['fixture'])
  const [subject] = subjects
  expect(subjectPaths(subject).map(({ key }) => key)).toEqual(['area'])
  const nested = subjectPaths(subject, 'area')
  expect(nested.map(({ key }) => key)).toEqual(['area/visible'])
  expect(parentPaths(subject, nested[0]).map(({ key }) => key)).toEqual([
    'area',
  ])
  expect(
    lessonSections(nested[0]).map((section) =>
      section.lessons.map(({ slug }) => slug),
    ),
  ).toEqual([['one'], ['two']])
})
