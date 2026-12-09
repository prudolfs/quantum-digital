import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { publicEnv } from '@/env'

export const loadMcpPilot = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { env } = await import('cloudflare:workers')
    const requestUrl = new URL(getRequest().url)
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(
      requestUrl.hostname,
    )
    return {
      enabled: env.MCP_PILOT_ENABLED === 'true',
      bookingEnabled:
        env.MCP_PILOT_ENABLED === 'true' && env.MCP_BOOKING_ENABLED === 'true',
      endpoint: new URL(
        '/mcp',
        local ? requestUrl.origin : publicEnv.VITE_SITE_URL,
      ).href,
    }
  },
)
