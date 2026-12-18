import { createFileRoute } from '@tanstack/react-router'
import { llmsText } from '@/lib/discovery'
import { fetchPublishedContent } from '@/server/content'

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async () =>
        new Response(llmsText(await fetchPublishedContent()), {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        }),
    },
  },
})
