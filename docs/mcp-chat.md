# Chat MCP and agent booking plan

## Current behavior

- The **Book a meeting** action starts a conversation when booking is configured. The assistant checks Cal.com for the selected 15-, 30-, or 60-minute event type and shows available times in the visitor’s time zone. Picking a slot reveals the name and email fields.
- **Confirm booking** sends the selected slot, attendee details, and a fresh Turnstile token to `/api/chat-booking`. The Worker checks the origin and browser session, validates Turnstile, and asks Convex to claim the latest saved offer before calling Cal.com. Convex checks the event type and selected start and returns an existing receipt if the offer has already been claimed. [Booking route](../src/routes/api.chat-booking.ts) · [Convex claim](../convex/conversations.ts)
- Cal.com can return `accepted` or `pending`. The chat saves the receipt against the conversation and uses it when answering follow-up questions. If the result is ambiguous, the claim remains and the chat asks the visitor to check email before trying again. [Cal.com integration](../src/server/cal-booking.ts) · [Booking card](../src/components/chat-booking.tsx)
- The [public Cal.com profile](https://cal.com/prudolfs) lists the same 15-, 30-, and 60-minute options as the chat configuration. On December 9, 2026, the Cal.com API reported a 1,440-minute minimum notice and a five-business-day booking window for all three event types. A read-only slots check returned no starts less than 24 hours away. Host confirmation and booker email verification were disabled. The API response omitted the attendee email suppression setting. Invite delivery and the attendee’s RSVP were outside that check. [Cal.com event type API](https://cal.com/docs/api-reference/v2/event-types/get-an-event-type)
- The [public chat](https://quantum-digital.pukitis-rudolfs.workers.dev/chat) currently uses the Worker hostname. Publish the permanent connection URL on the custom domain when it is ready.
- Turnstile is embedded above the composer. It runs in interaction-only mode and hides after verification. The browser renews the single-use token as actions consume it or it expires. Chat generation, inquiry draft creation, and booking confirmation validate their tokens server-side. [Current chat behavior](chat-behavior.md#cloudflare-turnstile) · [Turnstile token validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- The owner confirmed on the public chat that sending a message, **Contact Rudolfs**, and **Book a meeting** are blocked while verification is pending. Keep the existing browser verification flow. The configured hostname must still be authorized when the site moves to the custom domain. [Turnstile hostname management](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/)

## Target experience

Just below the description under **Let’s talk about your project**, add a secondary line. “Using your own AI assistant? **Connect your agent**.” The link opens the dedicated `/connect-agent` page and stays available while Turnstile is showing in chat.

The setup page explains what the agent can do, walks the visitor through adding the server in a supported MCP client, and offers **Copy MCP URL**. Anyone interested in working with Quantum Digital can create a connection on the setup page and copy a short-lived access token into their client.

Share `/connect-agent` by email or message when a customer needs instructions or a connection token. Share `/mcp` directly when they already have a token and know how to add a server. Both URLs are public and contain no credentials. Opening the setup page or copying the endpoint requires no chat verification. After creating a connection, visitors can copy the raw token for a bearer token field or copy the complete value for a custom `Authorization` header. Tool calls require the agent’s connection token and are rate-limited.

The connection lets a visitor grant temporary access to ask project questions, check availability, and book one introductory call for them. For public access, the visitor supplies the attendee’s name and email at setup. The connection uses that address for its one booking. The agent can choose and book a time the visitor has delegated it to arrange. Cal.com sends its usual invite after booking without a separate email code. The attendee can RSVP through the invite and joins the meeting themselves. A Cal.com `accepted` result means the slot was reserved. The RSVP and attendance happen separately. [Google Calendar RSVP](https://support.google.com/calendar/answer/37135)

Offer the 30-minute event type through MCP and keep the three durations in the existing browser flow. If a visitor asks for “tomorrow morning” and no slot fits, the agent can explain the 24-hour notice and offer the next times Cal.com actually returns. When the visitor has delegated a specific time or range, the agent should ask for another preference before booking outside it. A visitor whose client cannot connect can still use the public Cal.com profile.

## Phase 1 — Verify the booking baseline

- [x] Run a controlled end-to-end booking against a test event type and inbox. Check the Cal.com status, host calendar entry, attendee email, join link, RSVP, and cancellation or rescheduling links.
- [x] Document the settings needed for immediate booking and attendee email on the event type used by MCP. Preserve the `pending` result for event types that require host approval.
- [x] Cover the 24-hour boundary, a next-day time inside that boundary, and a requested range beyond the Cal.com window. Check times in Europe/Riga and a visitor time zone across a date boundary.
- [x] Confirm the chat keeps the correct local time and receipt after reload and handles a stale slot, concurrent requests, and an ambiguous Cal.com response without creating a duplicate.

### Cal.com settings for the 30-minute event

Use the standard Cal.com booking endpoint so the event type’s notice, booking window, and calendar conflicts apply. For immediate booking, keep **Requires confirmation** off. Keep **Requires booker email verification** off for this API flow. MCP accepts a visitor-provided email and uses the standard Cal.com invite. The event type should accept name and email with no additional required booking fields. Leave attendee confirmation emails enabled, and configure a destination calendar and a meeting location that provides a join link. Check that the attendee can cancel or reschedule from the booking email. [Cal.com event type setup](https://cal.com/blog/event-types-guide-calcom) · [Cal.com booking API](https://cal.com/docs/api-reference/v2/bookings/create-a-booking) · [Cal.com host confirmation](https://website.cal.com/features/requires-confirmation)

The read-only API check confirmed the current 30-minute event type has host confirmation and Cal.com booker email verification disabled. The API omitted the attendee email suppression setting. Chat continues to report `pending` as awaiting host approval if a configured event type requires approval. Run the live check with a dedicated test event, host calendar, and attendee inbox to verify delivery and RSVP.

The live slots API returned no 30-minute starts inside the first 24 hours or in the sampled range beyond five business days. It returned slots between 24 and 48 hours out. The automated tests cover a slot at exactly 24 hours, a next-day request inside the limit, dates in Europe/Riga and America/Los_Angeles, concurrent Convex claims, and Worker responses to a provider rejection or timeout. The browser test verifies the local booking time and receipt before and after reload.

## Phase 2 — Build and test remote MCP

- [x] Add a protected `/mcp` Streamable HTTP endpoint to the Cloudflare Worker.
- [x] Add the shareable `/connect-agent` page with supported-client setup instructions, available permissions, and a yellow **Copy MCP URL** button with a robot icon and copy feedback. Link to it under the chat introduction when MCP is enabled. Verify that direct navigation, opening the link while Turnstile is pending, and copying the URL work on desktop and mobile.
- [x] Add short-lived opaque bearer credentials and revocation for clients that support authorization headers. Check the credential on each MCP call. Store the credential hash, scopes, expiry, usage, and revocation in Convex. Keep the secret out of URLs, logs, and analytics.
- [x] Expose `ask_quantum` and `find_call_times`. Reuse the assistant’s published context and Cal.com availability logic. Keep agent conversations scoped to their grants and bound model spend and availability queries per grant and across the endpoint.
- [x] Give MCP a bounded list of available slots across the requested date range so the visitor’s agent can compare them with its calendar. Return exact starts and time zones with short-lived slot identifiers. Use Cal.com’s lead time and booking window as the source of truth. If the range is empty, offer alternatives separately so the agent can respect the visitor’s instructions.
- [x] Test client setup, grant expiry and revocation, and isolation between different visitors.

Claude Code connected to the locally built Worker using a test credential and a controlled bridge. Chromium and iPhone 16 WebKit checks verified the public setup page, clipboard feedback, and access from chat while its actions waited for Turnstile. Automated tests cover tool scopes, model context, calendar results, expiry, quotas, revocation, and grant isolation. The public Worker has yet to enable MCP.

The local pilot tested eight replies and 20 availability checks per grant, with daily limits of 40 replies and 150 availability checks across grants. Use these as the starting point for public rollout testing in Phase 4. Replies also count toward the website’s shared generation limit. Each grant keeps up to four exchanges. Slot IDs last up to ten minutes, expire with the grant or slot start, and are separate from booking receipts.

## Phase 3 — Let the agent book the call

- [x] Add `book_call` behind a booking scope. Explain at connection time that the agent may book one introductory call for the attendee. Bind the grant to the attendee’s name and email so the agent can only book for that attendee.
- [x] Reuse the Cal.com booking integration and the Convex claim pattern. Accept a future slot issued to the same grant for an allowed event type. Cal.com remains authoritative if availability changes between lookup and booking.
- [x] Make the booking claim atomic and store the Cal.com booking UID when available. Return the existing receipt on retries. Keep ambiguous outcomes protected against duplicate submissions and define how to reconcile them before releasing the claim.
- [x] Return distinct results for booked, awaiting host approval, stale slot, and unknown outcome. Show local date and time in the receipt. Tell the visitor where to look for the invite after an accepted booking without reporting an RSVP or claiming delivery from the API result alone.
- [x] Exercise duplicate calls, a changed attendee email, a revoked grant, and an ambiguous timeout using the MCP endpoint, Convex test database, and simulated Cal.com responses.
- [x] Verify a controlled live agent booking for the AI integration intro scenario. On December 9, 2026, the local Worker booked the earliest slot returned by Cal.com. Cal.com confirmed the 30-minute booking and provided a meeting link. Convex stored the matching booking UID, and repeating the call returned the same receipt without creating another booking.
- [x] Confirm that the attendee received the calendar invite and can RSVP from it.

### Reconcile an unknown outcome

The receipt’s reference identifies the claim and is included in Cal.com booking metadata as `quantumDigitalMcpBooking`. If Cal.com may have received the request, keep the claim and check the Cal.com dashboard or bookings API for the same reference, event type, start, and attendee. The operator can inspect the claim with `pnpm exec convex run mcpBookings:review '{"bookingId":"<reference>"}'`. If Cal.com has the booking, record its UID and `accepted` or `pending` status. Use `not_created` only after verifying that no booking was created. Reconciliation becomes available after two minutes to let the original request settle. An unresolved claim stays blocked until reviewed, even if the original grant expires. Resolved records are pruned 30 days after the selected meeting time. [Cal.com booking creation](https://cal.com/docs/api-reference/v2/bookings/create-a-booking) · [Cal.com booking lookup](https://cal.com/docs/api-reference/v2/bookings/get-all-bookings)

```sh
pnpm exec convex run mcpBookings:reconcile '{"bookingId":"<reference>","outcome":{"status":"accepted","uid":"<cal-booking-uid>"}}'
pnpm exec convex run mcpBookings:reconcile '{"bookingId":"<reference>","outcome":{"status":"not_created"}}'
```

## Phase 4 — Open MCP to the public

- [x] Add self-serve connection setup on `/connect-agent`. Issue short-lived scoped Convex grants directly to visitors and authenticate clients with bearer tokens.
- [x] Collect the attendee’s name and email when the visitor delegates booking. Bind them to that connection so the agent passes only the selected slot ID. Keep one booking per connection and reuse the atomic claim, duplicate prevention, and reconciliation logic. Use Cal.com’s standard invite and RSVP flow.
- [x] Set and test limits for issuing connections, asking project questions, checking availability, and attempting new bookings. Bound token issuance per IP and across the endpoint, and bound new booking attempts per attendee email and across the endpoint. Return clear retry guidance for temporary limits. A retry can retrieve its existing receipt without consuming another booking attempt.
- [x] Verify public setup from chat, both credential copy actions, live Cal.com availability, and disconnect on desktop Chromium and mobile WebKit. Connect Claude Code to the local Worker with a public token. Cover expiry and booking with a simulated Cal.com response. Verify that a real local Convex deployment can claim a public booking and replay its saved receipt.
- [x] Prototype read-only WebMCP for project questions and call availability in the open chat. Use the same connection issuance and read quotas. Verify tool discovery, execution with a test response, and cleanup in Chromium's WebMCP testing mode.
- [x] Verify a live booking through a public self-serve connection on the hosted Worker. On December 9, 2026, the flow from `/chat` issued a booking token, selected the earliest available slot, and booked a 30-minute call. Cal.com and Convex reported the same accepted booking.
- [ ] Confirm that the attendee received the invite from the public booking.

Set `MCP_PUBLIC_ENABLED=true` to open self-serve connections and `MCP_BOOKING_ENABLED=true` to allow agents to book. Deploy the updated Convex schema and functions before enabling public MCP on the Worker. For local browser testing, set both flags in `.dev.vars`, restart the development server, and open `/connect-agent`. Set `MCP_WEB_ENABLED=true` to test the read-only browser tools with Chrome’s WebMCP testing flag. [Chrome WebMCP](https://developer.chrome.com/docs/ai/webmcp)

Public tokens last one hour. The initial limits are five new connections per IP and 60 across the service per hour, and three booking attempts per attendee email and 12 across the service per 24 hours. Project questions and availability checks use the Phase 2 quotas. Booking attempts that reach Cal.com count even when the slot has gone stale. Saved receipts are available until the connection expires or is disconnected.

## Phase 5 — Move to the custom domain

- [ ] Add the custom domain to the Worker. Verify the existing chat entry, session cookies, same-origin API calls, and booking on the new hostname. [Workers custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- [ ] Publish the setup page and update the copied `/mcp` URL to the custom domain. Verify token issuance and tool calls on the new hostname, have existing clients reconnect there, and retire their old grants.

References for implementation. [Cloudflare remote MCP servers](https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/) · [Cal.com host confirmation](https://website.cal.com/features/requires-confirmation) · [Chrome WebMCP](https://developer.chrome.com/docs/ai/webmcp)
