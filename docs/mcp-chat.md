# Chat MCP and agent booking plan

## Current behavior

- The **Book a meeting** action starts a conversation when booking is configured. The assistant checks Cal.com for the selected 15-, 30-, or 60-minute event type and shows available times in the visitor’s time zone. Picking a slot reveals the name and email fields.
- **Confirm booking** sends the selected slot, attendee details, and a fresh Turnstile token to `/api/chat-booking`. The Worker checks the origin and browser session, validates Turnstile, and asks Convex to claim the latest saved offer before calling Cal.com. Convex checks the event type and selected start and returns an existing receipt if the offer has already been claimed. [Booking route](../src/routes/api.chat-booking.ts) · [Convex claim](../convex/conversations.ts)
- Cal.com can return `accepted` or `pending`. The chat saves the receipt against the conversation and uses it when answering follow-up questions. If the result is ambiguous, the claim remains and the chat asks the visitor to check email before trying again. [Cal.com integration](../src/server/cal-booking.ts) · [Booking card](../src/components/chat-booking.tsx)
- The [public Cal.com profile](https://cal.com/prudolfs) lists the same 15-, 30-, and 60-minute options as the chat configuration. On December 9, 2026, the Cal.com API reported a 1,440-minute minimum notice and a five-business-day booking window for all three event types. A read-only slots check returned no starts less than 24 hours away. Host confirmation and booker email verification were disabled. The API response omitted the attendee email suppression setting. Invite delivery and the attendee’s RSVP were outside that check. [Cal.com event type API](https://cal.com/docs/api-reference/v2/event-types/get-an-event-type)
- The [public chat](https://quantum-digital.pukitis-rudolfs.workers.dev/chat) currently uses the Worker hostname. Use it for the private pilot and publish the permanent connection URL on the custom domain when it is ready.
- Turnstile is embedded above the composer. It runs in interaction-only mode and hides after verification. The browser renews the single-use token as actions consume it or it expires. Chat generation, inquiry draft creation, and booking confirmation validate their tokens server-side. [Current chat behavior](chat-behavior.md#cloudflare-turnstile) · [Turnstile token validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- The owner confirmed on the public chat that sending a message, **Contact Rudolfs**, and **Book a meeting** are blocked while verification is pending. Keep the existing browser verification flow. The configured hostname must still be authorized when the site moves to the custom domain. [Turnstile hostname management](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/)

## Target experience

Just below the description under **Let’s talk about your project**, add a secondary line. “Using your own AI assistant? **Connect your agent**.” The link opens the dedicated `/connect-agent` page and stays available while Turnstile is showing in chat.

The setup page explains what the agent can do, walks the visitor through adding the server in a supported MCP client, and offers **Copy MCP URL**. During the private pilot, it explains how invited customers receive their own short-lived access token and configure their client to send it. When OAuth is available, the instructions can show how to approve the connection in the browser so the client receives its credential automatically.

Share `/connect-agent` by email or message when a customer needs instructions. Share `/mcp` directly when they already know how to add a server. Both links are safe to share and contain no credentials. Opening the setup page or copying the endpoint requires no chat verification. Tool calls require the agent’s own credential.

The connection lets a visitor grant temporary access to ask project questions, check availability, and book one introductory call for them. The agent can choose and book a time the visitor has delegated it to arrange, without a second confirmation on the site. The attendee can RSVP through the email or calendar invitation and joins the meeting themselves. A Cal.com `accepted` result means the booking was created. It does not record an attendee RSVP or attendance. [Google Calendar RSVP](https://support.google.com/calendar/answer/37135)

For the pilot, offer the 30-minute event type to MCP and keep the three durations in the existing browser flow. If a visitor asks for “tomorrow morning” and no slot fits, the agent can explain the 24-hour notice and offer the next times Cal.com actually returns. When the visitor has delegated a specific time or range, the agent should ask for another preference before booking outside it. A visitor whose client cannot connect can still use the public Cal.com profile.

## Phase 1 — Verify the booking baseline

- [ ] Run a controlled end-to-end booking against a test event type and inbox. Check the Cal.com status, host calendar entry, attendee email, join link, RSVP, and cancellation or rescheduling links.
- [x] Document the settings needed for immediate booking and attendee email on the event type used by MCP. Preserve the `pending` result for event types that require host approval.
- [x] Cover the 24-hour boundary, a next-day time inside that boundary, and a requested range beyond the Cal.com window. Check times in Europe/Riga and a visitor time zone across a date boundary.
- [x] Confirm the chat keeps the correct local time and receipt after reload and handles a stale slot, concurrent requests, and an ambiguous Cal.com response without creating a duplicate.

### Cal.com settings for the 30-minute pilot

Use the standard Cal.com booking endpoint so the event type’s notice, booking window, and calendar conflicts apply. For immediate booking, keep **Requires confirmation** off. Keep Cal.com’s separate **Requires booker email verification** option off for this API flow and verify the attendee’s email during MCP setup. The event type should accept name and email with no additional required booking fields. Leave attendee confirmation emails enabled, and configure a destination calendar and a meeting location that provides a join link. Check that the attendee can cancel or reschedule from the booking email. [Cal.com event type setup](https://cal.com/blog/event-types-guide-calcom) · [Cal.com booking API](https://cal.com/docs/api-reference/v2/bookings/create-a-booking) · [Cal.com host confirmation](https://website.cal.com/features/requires-confirmation)

The read-only API check confirmed the current 30-minute event type has host confirmation and Cal.com booker email verification disabled. The API omitted the attendee email suppression setting. Chat continues to report `pending` as awaiting host approval if a configured event type requires approval. Run the live check with a dedicated test event, host calendar, and attendee inbox to verify delivery and RSVP.

The live slots API returned no 30-minute starts inside the first 24 hours or in the sampled range beyond five business days. It returned slots between 24 and 48 hours out. The automated tests cover a slot at exactly 24 hours, a next-day request inside the limit, dates in Europe/Riga and America/Los_Angeles, concurrent Convex claims, and Worker responses to a provider rejection or timeout. The browser test verifies the local booking time and receipt before and after reload.

## Phase 2 — Add a private remote MCP pilot

- [x] Add a protected `/mcp` Streamable HTTP endpoint to the Cloudflare Worker.
- [x] Add the shareable `/connect-agent` page with supported-client setup instructions, available permissions, pilot access instructions, and a yellow **Copy MCP URL** button with a robot icon and copy feedback. Link to it under the chat introduction when MCP is enabled. Verify that direct navigation, opening the link while Turnstile is pending, and copying the URL work on desktop and mobile.
- [x] Add operator issuance and revocation of short-lived opaque bearer credentials for invited testers with clients that support authorization headers. Check the credential on each MCP call. Store the credential hash, scopes, expiry, usage, and revocation in Convex. Keep the secret out of URLs, logs, and analytics.
- [x] Expose `ask_quantum` and `find_call_times`. Reuse the assistant’s published context and Cal.com availability logic. Keep agent conversations scoped to their grants and bound model spend and availability queries per grant and across the endpoint.
- [x] Give MCP a bounded list of available slots across the requested date range so the visitor’s agent can compare them with its calendar. Return exact starts and time zones with short-lived slot identifiers. Use Cal.com’s lead time and booking window as the source of truth. If the range is empty, offer alternatives separately so the agent can respect the visitor’s instructions.
- [x] Test setup with the pilot client, grant expiry and revocation, and isolation between different visitors. Keep access limited to invited testers while evaluating the connection flow.

Claude Code connected to the locally built Worker using a test credential and a controlled bridge. Chromium and iPhone 16 WebKit checks verified the public setup page, clipboard feedback, and access from chat while its actions waited for Turnstile. Automated tests cover tool scopes, model context, calendar results, expiry, quotas, revocation, and grant isolation. The public Worker has yet to enable the pilot.

### Enable the pilot and invite a tester

Deploy the Convex schema and functions before enabling `MCP_PILOT_ENABLED=true` on the Worker. Set `VITE_SITE_URL` to the canonical public origin before building the site. The setup page is public and the chat intro link appears when the pilot is enabled. The Worker returns 404 for `/mcp` while the pilot is disabled.

For local development, set `MCP_PILOT_ENABLED=true` in `.dev.vars`, restart `pnpm dev`, and open `http://localhost:3000/chat`. The setup page uses the local origin for its server address and client configuration. An MCP request without a token returns 401 when the pilot is enabled.

Generate a separate token for each invited tester. This command writes the token to a private temporary file and prints the file path and digest.

```sh
node --input-type=module -e '
  import { createHash, randomBytes } from "node:crypto"
  import { mkdtempSync, writeFileSync } from "node:fs"
  import { tmpdir } from "node:os"
  import { join } from "node:path"
  const token = "qdmcp_" + randomBytes(32).toString("hex")
  const file = join(mkdtempSync(join(tmpdir(), "qd-mcp-")), "token")
  writeFileSync(file, token, { mode: 0o600, flag: "wx" })
  console.log(file)
  console.log(createHash("sha256").update(token).digest("hex"))
'
pnpm exec convex run mcpGrants:issue '{"tokenHash":"<digest>","scopes":["ask","availability"],"minutes":60}'
```

Run the Convex command against the deployment used by the Worker. Use `--prod` for the production deployment. Record the returned grant ID to revoke the token with `pnpm exec convex run mcpGrants:revoke '{"grantId":"<grant-id>"}'`. Share `/connect-agent` by email or message and deliver the token separately through a private channel. The tester adds the token through an `Authorization: Bearer …` header. The setup page includes a Claude Code configuration that reads it from a local environment variable. [Claude Code MCP setup](https://code.claude.com/docs/en/mcp)

Each grant allows eight replies and 20 availability checks during its lifetime. The pilot allows up to 40 replies and 150 availability checks per UTC day across grants. Replies also count toward the website’s shared generation limit. Each grant keeps up to four exchanges. Slot IDs last up to ten minutes, expire with the grant or slot start, and are separate from booking receipts.

## Phase 3 — Let the agent book the call

- [x] Add `book_call` behind a booking scope. Explain at connection time that the agent may book one introductory call for the attendee. Bind the grant to the attendee’s name and an email already verified for that visitor, using an allowlisted verified identity for the pilot.
- [x] Reuse the Cal.com booking integration and the Convex claim pattern. Accept a future slot issued to the same grant for an allowed event type. Cal.com remains authoritative if availability changes between lookup and booking.
- [x] Make the booking claim atomic and store the Cal.com booking UID when available. Return the existing receipt on retries. Keep ambiguous outcomes protected against duplicate submissions and define how to reconcile them before releasing the claim.
- [x] Return distinct results for booked, awaiting host approval, stale slot, and unknown outcome. Show local date and time in the receipt. Tell the visitor where to look for the invite after an accepted booking without reporting an RSVP or claiming delivery from the API result alone.
- [x] Exercise duplicate calls, a changed attendee email, a revoked grant, and an ambiguous timeout using the MCP endpoint, Convex test database, and simulated Cal.com responses.
- [x] Verify a controlled live agent booking for the AI integration intro scenario. On December 9, 2026, the local Worker booked the earliest slot returned by Cal.com. Cal.com confirmed the 30-minute booking and provided a meeting link. Convex stored the matching booking UID, and repeating the call returned the same receipt without creating another booking.
- [x] Confirm that the attendee received the calendar invite and can RSVP from it.

### Enable booking for an invited tester

Set `MCP_BOOKING_ENABLED=true` on the Worker alongside `MCP_PILOT_ENABLED=true`. Keep the booking flag off while testing the other MCP tools against an event type that can send real invites. Both flags default to off. Deploy the Convex schema and functions before enabling the pilot in the target environment.

For the pilot, verify ownership of the attendee’s inbox out of band and confirm that the attendee wants to delegate one booking before adding them to the allowlist. Run the internal commands against the Convex deployment used by the Worker. Use the resulting attendee ID when issuing the temporary grant as described above.

```sh
pnpm exec convex run mcpBookings:allowVerifiedAttendee '{"name":"<verified attendee name>","email":"<verified attendee email>"}'
pnpm exec convex run mcpGrants:issue '{"tokenHash":"<digest>","scopes":["ask","availability","booking"],"minutes":60,"bookingAttendeeId":"<attendee-id>"}'
```

The agent passes only the slot ID from a current `find_call_times` response. The Worker uses the attendee on the grant and the configured 30-minute Cal.com event. There is one booking per grant. A retry returns the saved receipt. A new grant for the same verified attendee also waits while an earlier request is unresolved or there is an upcoming booking. Revoking a grant blocks new calls without undoing a booking already sent to Cal.com.

### Reconcile an unknown outcome

The receipt’s reference identifies the claim and is included in Cal.com booking metadata as `quantumDigitalMcpBooking`. If Cal.com may have received the request, keep the claim and check the Cal.com dashboard or bookings API for the same reference, event type, start, and attendee. The operator can inspect the claim with `pnpm exec convex run mcpBookings:review '{"bookingId":"<reference>"}'`. If Cal.com has the booking, record its UID and `accepted` or `pending` status. Use `not_created` only after verifying that no booking was created. Reconciliation becomes available after two minutes to let the original request settle. An unresolved claim stays blocked until reviewed, even if the original grant expires. Resolved records are pruned 30 days after the selected meeting time. [Cal.com booking creation](https://cal.com/docs/api-reference/v2/bookings/create-a-booking) · [Cal.com booking lookup](https://cal.com/docs/api-reference/v2/bookings/get-all-bookings)

```sh
pnpm exec convex run mcpBookings:reconcile '{"bookingId":"<reference>","outcome":{"status":"accepted","uid":"<cal-booking-uid>"}}'
pnpm exec convex run mcpBookings:reconcile '{"bookingId":"<reference>","outcome":{"status":"not_created"}}'
```

## Phase 4 — Choose public connection support

- [ ] Test the target MCP clients and choose OAuth for clients that require or benefit from browser authorization. Use the same scoped Convex grants for tool calls.
- [ ] For a public booking rollout, verify ownership of the attendee email before granting booking permission. Use a verified identity or an email link during connection setup. Keep the email RSVP as a separate step after booking.
- [ ] Validate expiry, disconnect, rate limits, and production configuration before enabling public access. Keep independent controls for disabling MCP access and agent booking.
- [ ] Prototype WebMCP on supported browsers after remote MCP works. Let a browser agent discover the project and availability tools in the open chat. Use the same scoped authorization and booking logic if WebMCP is also allowed to book.

## Phase 5 — Move to the custom domain

- [ ] Add the custom domain to the Worker. Verify the existing chat entry, session cookies, same-origin API calls, and booking on the new hostname. [Workers custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- [ ] Publish the setup page and update the copied `/mcp` URL to the custom domain. If OAuth is enabled, verify protected resource metadata, issuer URLs, and the authorization round trip on the new hostname. Have pilot clients reconnect at the new URL and retire their old grants. [MCP HTTP authorization](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/index.mdx)

References for implementation. [Cloudflare remote MCP servers](https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/) · [MCP HTTP authorization](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/index.mdx) · [Cal.com host confirmation](https://website.cal.com/features/requires-confirmation) · [Chrome WebMCP](https://developer.chrome.com/docs/ai/webmcp)
