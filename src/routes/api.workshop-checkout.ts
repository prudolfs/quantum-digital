import { createFileRoute } from '@tanstack/react-router'
import { beginWorkshopCheckout } from '@/server/workshop-checkout'

export const Route = createFileRoute('/api/workshop-checkout')({
  server: {
    handlers: { POST: ({ request }) => beginWorkshopCheckout(request) },
  },
})
