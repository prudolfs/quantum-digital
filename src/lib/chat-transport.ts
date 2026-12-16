import { DefaultChatTransport } from 'ai'
import type { WorkshopLocale } from '../../shared/workshop'

export function createConversationTransport(
  onTokenConsumed: () => void,
  workshop?: WorkshopLocale,
) {
  let revision = 0
  let token = ''
  let serviceContext: string | undefined
  const consumeToken = () => {
    token = ''
    onTokenConsumed()
  }
  const transport = new DefaultChatTransport({
    api: workshop ? `/api/chat?workshop=${workshop}` : '/api/chat',
    body: () => ({
      revision,
      turnstileToken: token,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      ...(serviceContext ? { serviceContext } : {}),
    }),
    fetch: async (url, options) => {
      try {
        const response = await fetch(url, options)
        const savedRevision = response.headers.get('X-QD-Revision')
        if (savedRevision) revision = Number(savedRevision)
        return response
      } finally {
        consumeToken()
      }
    },
  })
  return {
    transport,
    setServiceContext: (value: string | undefined) => {
      serviceContext = value
    },
    setRevision: (value: number) => {
      revision = value
    },
    setToken: (value: string) => {
      token = value
    },
    consumeToken,
  }
}
