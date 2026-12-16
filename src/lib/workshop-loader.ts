import { createServerFn } from '@tanstack/react-start'
import { getRequest, setResponseHeader } from '@tanstack/react-start/server'
import { resolveWorkshopOffer } from '@/server/workshop-pricing'
import { z } from 'zod'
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
  .handler(({ data }) => {
    const request = getRequest()
    const url = new URL(request.url)
    if (data.sessionId) url.searchParams.set('session_id', data.sessionId)
    setResponseHeader('Cache-Control', 'no-store')
    return readWorkshopStatus(
      new Request(url, { headers: request.headers }),
      data.locale,
    )
  })
