import { createFileRoute } from '@tanstack/react-router'
import { learnHead } from '@/modules/learn'
import { ResourcesPage } from '@/modules/learn/resources-page'
import { resources } from '@/modules/learn/resources'

export const Route = createFileRoute('/learn/resources')({
  head: () => learnHead(resources.title, resources.summary, '/learn/resources'),
  component: ResourcesPage,
})
