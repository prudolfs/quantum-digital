import type { WorkshopLocale } from './workshop'

export type WorkshopOrderProof = {
  receiptHash: string
  sessionId: string
  locale: WorkshopLocale
}

export type WorkshopOrderStatus =
  | { status: 'pending' | 'preparing' | 'review' | 'refunded' | 'unavailable' }
  | { status: 'ready'; bookingUrl: string }

export type WorkshopBookingReturn = {
  order: WorkshopOrderStatus
  proof: WorkshopOrderProof | null
  reference: string | null
}
