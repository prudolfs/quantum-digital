import { createServerFn } from '@tanstack/react-start'
import { getRequest, setResponseHeader } from '@tanstack/react-start/server'
import { fetchPublishedContent } from '@/server/content'
import { resolveWorkshopOffer } from '@/server/workshop-pricing'
import { z } from 'zod'
import { defaultContent } from '../../shared/content-defaults'
import {
  readWorkshopStatus,
  workshopCheckoutEnabled,
} from '@/server/workshop-checkout'

export const loadWorkshopCheckout = createServerFn({ method: 'GET' }).handler(
  () => {
    const enabled = workshopCheckoutEnabled()
    const { amount } = resolveWorkshopOffer(getRequest())
    setResponseHeader('Cache-Control', 'private, no-store')
    return { enabled, amount }
  },
)

export const loadWorkshopStatus = createServerFn({ method: 'GET' })
  .validator(
    z.object({
      locale: z.enum(['en', 'lv']),
      sessionId: z.string().max(250).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const request = getRequest()
    const url = new URL(request.url)
    if (data.sessionId) url.searchParams.set('session_id', data.sessionId)
    setResponseHeader('Cache-Control', 'no-store')
    setResponseHeader('Referrer-Policy', 'no-referrer')
    const [booking, content] = await Promise.all([
      readWorkshopStatus(
        new Request(url, { headers: request.headers }),
        data.locale,
      ),
      fetchPublishedContent().catch(() => defaultContent),
    ])
    return { booking, contactEmail: content.settings.contactEmail }
  })
