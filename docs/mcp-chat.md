# Chat verification and MCP booking plan

## Current behavior

- The **Book a meeting** action starts a conversation when booking is configured. The assistant checks Cal.com for the selected 15-, 30-, or 60-minute event type and shows available times in the visitor’s time zone. Picking a slot reveals the name and email fields.
- **Confirm booking** sends the selected slot, attendee details, and a fresh Turnstile token to `/api/chat-booking`. The Worker checks the origin and browser session, validates Turnstile, and asks Convex to claim the latest saved offer before calling Cal.com. Convex checks the event type and selected start and returns an existing receipt if the offer has already been claimed. [Booking route](../src/routes/api.chat-booking.ts) · [Convex claim](../convex/conversations.ts)
- Cal.com can return `accepted` or `pending`. The chat saves the receipt against the conversation and uses it when answering follow-up questions. If the result is ambiguous, the claim remains and the chat asks the visitor to check email before trying again. [Cal.com integration](../src/server/cal-booking.ts) · [Booking card](../src/components/chat-booking.tsx)
- The [public Cal.com profile](https://cal.com/prudolfs) lists the same 15-, 30-, and 60-minute options as the chat configuration. On December 9, 2026, the Cal.com API reported a 1,440-minute minimum notice and a five-business-day booking window for all three event types. A read-only slots check returned no starts less than 24 hours away. Host confirmation and booker email verification were disabled. The API response omitted the attendee email suppression setting. Invite delivery and the attendee’s RSVP were outside that check. [Cal.com event type API](https://cal.com/docs/api-reference/v2/event-types/get-an-event-type)
- The [public chat](https://quantum-digital.pukitis-rudolfs.workers.dev/chat) currently uses the Worker hostname. Use it for the private pilot and publish the permanent connection URL on the custom domain when it is ready.
- Turnstile is embedded above the composer. It runs in interaction-only mode and hides after verification. The browser renews the single-use token as actions consume it or it expires. Chat generation, inquiry draft creation, and booking confirmation validate their tokens server-side. [Current chat behavior](chat-behavior.md#cloudflare-turnstile) · [Turnstile token validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)

## Target experience

A visitor opens `/chat` and passes a full-screen verification step before the composer opens. If Turnstile verifies automatically, the page moves straight into chat. If an interaction is needed, the verification screen shows it and shows how to retry if it fails.

The **Connect your agent** button lets a visitor grant temporary access to ask project questions, check availability, and book one introductory call for them. The agent can choose and book a time the visitor has delegated it to arrange, without a second confirmation on the site. The attendee can RSVP through the email or calendar invitation and joins the meeting themselves. A Cal.com `accepted` result means the booking was created. It does not record an attendee RSVP or attendance. [Google Calendar RSVP](https://support.google.com/calendar/answer/37135)

For the pilot, offer the 30-minute event type to MCP and keep the three durations in the existing browser flow. If a visitor asks for “tomorrow morning” and no slot fits, the agent can explain the 24-hour notice and offer the next times Cal.com actually returns. When the visitor has delegated a specific time or range, the agent should ask for another preference before booking outside it. A visitor whose client cannot connect can still use the public Cal.com profile.

## Phase 1 — Verify the booking baseline

- [ ] Run a controlled end-to-end booking against a test event type and inbox. Check the Cal.com status, host calendar entry, attendee email, join link, RSVP, and cancellation or rescheduling links.
- [ ] Document the settings needed for immediate booking and attendee email on the event type used by MCP. Preserve the `pending` result for event types that require host approval.
- [ ] Cover the 24-hour boundary, a next-day time inside that boundary, and a requested range beyond the Cal.com window. Check times in Europe/Riga and a visitor time zone across a date boundary.
- [ ] Confirm the chat keeps the correct local time and receipt after reload and handles a stale slot, concurrent requests, and an ambiguous Cal.com response without creating a duplicate.

## Phase 2 — Move chat verification to a full-screen entry

- [ ] Replace the composer widget with a full-screen verification view that completes automatically when possible. Check keyboard focus, screen-reader status, mobile layout, and retry after timeout or failure.
- [ ] Validate Turnstile on the Worker with a dedicated action and exchange the single-use token for a short-lived, server-enforced grant bound to the existing browser session. Keep the grant in a secure, HTTP-only cookie and preserve existing rate limits and same-origin checks.
- [ ] Scope the grant to chat generation and inquiry draft creation. Keep the explicit **Confirm booking** action and its fresh verification for browser bookings. Exercise the transition when the chat grant expires during a conversation and preserve typed input and restored messages.
- [ ] Test direct API requests with missing, expired, or mismatched grants, plus reload, restart, and navigation from a service page. Verify that opening chat or reconnecting never sends a message by itself.

## Phase 3 — Add a private remote MCP pilot

- [ ] Add a protected `/mcp` Streamable HTTP endpoint to the Cloudflare Worker. Put **Connect your agent** in the verified chat and show the endpoint, permissions, and expiry.
- [ ] For an invited pilot, issue a short-lived opaque bearer credential to a client that supports authorization headers. Authorize the connection on the Worker after Turnstile verification. Store the credential hash, scopes, expiry, usage, and revocation in Convex. Keep the secret out of URLs, logs, and analytics.
- [ ] Expose `ask_quantum` and `find_call_times`. Reuse the assistant’s published context and Cal.com availability logic. Keep agent conversations scoped to their grants and bound model spend and availability queries per grant and across the endpoint.
- [ ] Give MCP a bounded list of available slots across the requested date range so the visitor’s agent can compare them with its calendar. Return exact starts and time zones with short-lived slot identifiers. Use Cal.com’s lead time and booking window as the source of truth. If the range is empty, offer alternatives separately so the agent can respect the visitor’s instructions.
- [ ] Test setup with the pilot client, grant expiry and revocation, and isolation between different visitors. Keep access limited to invited testers while evaluating the connection flow.

## Phase 4 — Let the agent book the call

- [ ] Add `book_call` behind a booking scope. Explain at connection time that the agent may book one introductory call for the attendee. Bind the grant to the attendee’s name and an email already verified for that visitor, using an allowlisted verified identity for the pilot.
- [ ] Reuse the Cal.com booking integration and the Convex claim pattern. Accept a future slot issued to the same grant for an allowed event type. Cal.com remains authoritative if availability changes between lookup and booking.
- [ ] Make the booking claim atomic and store the Cal.com booking UID when available. Return the existing receipt on retries. Keep ambiguous outcomes protected against duplicate submissions and define how to reconcile them before releasing the claim.
- [ ] Return distinct results for booked, awaiting host approval, stale slot, and unknown outcome. Show local date and time in the receipt. Tell the visitor where to look for the invite after an accepted booking without reporting an RSVP or claiming delivery from the API result alone.
- [ ] Verify a controlled agent booking, email receipt, and RSVP end to end. Exercise duplicate calls, a changed attendee email, a revoked grant, and a timeout after Cal.com receives the request.

## Phase 5 — Choose public connection support

- [ ] Test the target MCP clients and choose OAuth for clients that require or benefit from browser authorization. Keep the Turnstile check in the browser approval flow and use the same scoped Convex grants for tool calls.
- [ ] For a public booking rollout, verify ownership of the attendee email before granting booking permission. Use a verified identity or an email link during connection setup. Keep the email RSVP as a separate step after booking.
- [ ] Validate expiry, disconnect, rate limits, and production configuration before enabling public access. Keep independent controls for disabling MCP access and agent booking.
- [ ] Prototype WebMCP on supported browsers after remote MCP works. Let a browser agent discover the project and availability tools in the open chat. Use the same scoped authorization and booking logic if WebMCP is also allowed to book.

## Phase 6 — Move to the custom domain

- [ ] Add the custom domain to the Worker and authorize the hostname in Turnstile. Verify full-screen verification, session cookies, same-origin API calls, and booking on the new hostname. [Workers custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) · [Turnstile hostname management](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/)
- [ ] Publish the new `/mcp` URL in **Connect your agent**. If OAuth is enabled, verify protected resource metadata, issuer URLs, and the authorization round trip on the new hostname. Have pilot clients reconnect at the new URL and retire their old grants. [MCP HTTP authorization](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/index.mdx)

References for implementation. [Cloudflare remote MCP servers](https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/) · [MCP HTTP authorization](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/index.mdx) · [Cal.com host confirmation](https://website.cal.com/features/requires-confirmation) · [Chrome WebMCP](https://developer.chrome.com/docs/ai/webmcp)
