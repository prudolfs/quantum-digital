# AI Guidance workshop operations

**Change the time in Cal.com. Refund the payment in Stripe.** Cancelling a booking leaves the payment intact. Refunding a payment leaves any existing appointment on the calendar.

Before making changes, match the purchaser’s email and live [Stripe payment](https://dashboard.stripe.com/payments) to the Cal.com booking UID. If a colleague is attending, confirm their identity with the purchaser. Check the terms agreed with the buyer. The pilot’s 24-hour cancellation policy was a draft.

## Reschedule

1. **No time requested yet** — The buyer can choose a time using the private link on the payment page or in the Quantum Digital email. Both copies allow one booking in total.
2. **Request awaiting approval** — Agree on a replacement time with the buyer. Open the request in [Cal.com Bookings](https://app.cal.com/bookings) and check the available actions before declining it. The original link may already be spent.
3. **Confirmed appointment** — Ask the buyer to use **Reschedule** in their Cal.com confirmation email, or open the existing booking in Cal.com and select **Reschedule** yourself.

After a change, check the new time and time zone, approve any pending request and verify the old slot is clear. Update the booking UID in Stripe payment metadata if it changed. No second payment is needed.

## Refund

1. In Stripe **live mode**, open **Payments**, locate the payment and check prior refunds. Verify the amount paid — €149 standard or €119.20 with the 20% regional discount.
2. Choose **⋯ → Refund payment**, check the amount, select a reason and confirm. Check the [refund status in Stripe](https://docs.stripe.com/refunds) before telling the buyer it succeeded.
3. **Partial refund** — Booking access stays active. Keep the appointment unless separately agreed.
4. **Full refund** — Check Cal.com for pending and confirmed bookings. Decline or cancel the matching appointment if present. Tell the buyer what was cancelled and how much was refunded.
5. In Convex, verify `refundedAt` on the order. The full-refund webhook blocks access on the payment page, stops queued email retries and queues private-link revocation. If a link was issued, verify `bookingState` is `revoked`. Once the calendar and link are resolved, run `workshopCal:reviewRefund` with `orderId` set to the order’s `_id` to record completion.

## Find an order or recover a link

- In the Convex dashboard, run `workshopCal:findOrder` with the buyer’s booking support reference as `sessionId`. Verify `livemode: true`, payment and purchaser email in Stripe before sharing a private link.
- **Missing email** — Check Resend and the order’s `emailState`. If paid, unrefunded and still unbooked, share the existing valid `bookingUrl` with the verified purchaser. Check Cal.com for an existing request before replacing an expired link.
- **Revocation needs review** — For `revoke_review`, check the private link in Cal.com. If still active, run `workshopCal:revokeLink` with `orderId`, `eventTypeId` and `linkId` from the order’s `_id`, `bookingEventTypeId` and `bookingLinkId`. If already removed, run `workshopCal:finishRevocation` with the same arguments and `removed: true`.
