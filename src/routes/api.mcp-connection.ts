import { createFileRoute } from '@tanstack/react-router'
import { handleMcpConnection } from '@/server/mcp-connection'

export const Route = createFileRoute('/api/mcp-connection')({
  server: {
    handlers: {
      POST: ({ request }) => handleMcpConnection(request),
      DELETE: ({ request }) => handleMcpConnection(request),
    },
  },
})
