export type McpBookingReceipt = {
  reference: string
  status: 'accepted' | 'pending' | 'unknown'
  start: string
  timeZone: string
}

export type McpBookingClaim =
  | {
      status: 'claimed'
      receipt: McpBookingReceipt
      attendee: { name: string; email: string }
    }
  | { status: 'existing'; receipt: McpBookingReceipt }
  | { status: 'stale_slot' | 'already_scheduled' | 'unavailable' }

export type McpBookingFinish =
  | { status: 'recorded'; receipt: McpBookingReceipt }
  | { status: 'released' }
