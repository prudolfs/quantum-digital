import type { WorkshopLocale } from './workshop'

export type WorkshopOrderProof = {
  receiptHash: string
  sessionId: string
  locale: WorkshopLocale
}

export type WorkshopOrderStatus =
  | { status: 'pending' | 'preparing' | 'review' | 'refunded' | 'unavailable' }
  | {
      status: 'ready'
      bookingUrl: string
      emailState?: 'queued' | 'sent' | 'failed'
    }

export type WorkshopBookingReturn = {
  order: WorkshopOrderStatus
  proof: WorkshopOrderProof | null
  reference: string | null
}

export function matchesWorkshopSession(
  id: unknown,
  livemode: boolean,
): id is string {
  return (
    typeof id === 'string' &&
    (livemode ? /^cs_live_[a-zA-Z0-9]+$/ : /^cs_test_[a-zA-Z0-9]+$/).test(id)
  )
}
