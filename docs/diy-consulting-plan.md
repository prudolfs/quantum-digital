# DIY consulting for small and midsize businesses

## The offer

**Build it with AI · A practical workshop for your business**

**Izveidojiet paši ar MI · Praktiska darbnīca jūsu uzņēmumam**

A hands-on workshop for small and midsize business owners who want to use AI to build something useful or improve how their business works. **No coding skills required.** In Latvian, use **Programmēšanas prasmes nav nepieciešamas.** Participants with coding experience are welcome. Rudolfs guides the client through one goal and adapts the tools and technical depth to their experience.

Start with one 60-minute session priced per business. A business owner or team lead can attend solo or bring one colleague who will help carry out the plan. Treat this two-person limit as a pilot proposal. Both participants work on the same goal and share one takeaway. Pilot the same offer in English and Latvian. Test a base price of **€149 per business** for the pilot, including preparation and follow-up. Use the Stripe ParityDeals app for eligible regional discounts. Apply the same pricing rules on the English and Latvian pages. Display the applicable price, currency, duration, and deliverables before checkout. [ParityDeals on Stripe](https://marketplace.stripe.com/apps/paritydeals)

| Stage              | What the client gets                                                                                                                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Before the session | A short intake about one workflow, the tools they already use, their experience, and what success would look like. Share an anonymized or synthetic example if useful.                                                                  |
| During the session | A recommendation on what to try first, a guided walk-through using their example, and time for the client to try the workflow themselves. Identify tool costs, review steps, and where a prototype would need more work before rollout. |
| After the session  | A one-page next-step plan with recommended tools, a starter prompt or checklist where useful, a way to test the result, and a clear first task for the person who will own it.                                                          |

Show several starting points and let each buyer bring one goal:

| Starting point                   | Example for the session                                                                                          |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Build a marketing page           | Draft and prototype a landing page for a new service, then review the copy and lead capture before publishing.   |
| Build software for your business | Prototype a simple intake form, internal dashboard, or quote calculator with sample data.                        |
| Do deeper research               | Compare vendors or explore a market with AI, then check important claims against original sources.               |
| Introduce AI into your business  | Pick a repetitive workflow, try it with anonymized examples, and decide where a person should review the output. |

Publish a sample takeaway and show the difference between a useful first version and a production rollout. Explain who will own the result, any tool costs, and when deeper engineering or support would be scoped separately.

## Workshop chat and discovery

The main **Let’s talk** chat offers available times and books free consultations. It also knows about the workshop alongside Rudolfs’s other services. Recommend it when visitors want to learn, build something themselves, or get guidance before trying AI in their business. Always link to the English workshop page at `/services/diy-consulting`. Its header uses an **EN / LV** switch between the two workshop pages. The workshop page introduces the offer and gives visitors the choice to book or ask the workshop assistant a question.

The workshop page offers **Book the workshop** and **Ask about the workshop**. The second action opens workshop chat at `/chat?service=diy-consulting` in English or `/lv/chat?service=diy-consulting` in Latvian. Both URLs reuse the existing chat UI and logic. The route sets the language for the interface and assistant, and the service parameter sets the workshop context. It shares the main chat’s approved information about Rudolfs’s background, experience, and work. Use that information when relevant and keep the conversation centered on the workshop. Help visitors pick one achievable goal and answer questions about fit and format. When the paid workshop fits, link to the workshop page in their selected language so they can pay before scheduling. When hiring Rudolfs to build the project fits better, link to the homepage’s services section at `/#services`. Give buyers a way to carry a short project summary into their intake with explicit consent.

During the pilot, leave the existing free general intro call available through its usual entry points. The workshop flow starts with direct purchase or chat, without a dedicated free prep call. Collect preparation details after payment. Review actual chat questions before deciding whether any buyers need a separate conversation.

The workshop can start as a standalone page shared through direct outreach, social posts, and referrals. Treat a homepage link as a pilot decision. If the offer shows demand, try a short link near the existing services or contact section before considering a dedicated card.

## Customer journey

1. Open the English or Latvian workshop page and see the price, outcomes, and next available date or scheduling window in the visitor’s time zone. Before charging, explain how to get help or a refund if none of the available times works.
2. Optionally ask the workshop assistant about fit, then pay once through Stripe Checkout. Stripe returns the buyer to the localized Quantum Digital success page. The page subscribes to the order in Convex and shows **Choose a time on Cal.com** as soon as the Stripe webhook has been processed and the link is ready.
3. Open the private link and book on the dedicated Workshop event. The buyer can share the single-use link with the person who will attend. The primary attendee books once and can add one colleague to the same appointment if the Cal.com guest flow supports it. Cal.com sends the calendar invite after booking. Quantum Digital shows the link on the success page without sending a separate booking-link email.
4. Attend the session and receive the one-page plan in the selected language.

## Routes and language

| Page                          | English                            | Latvian                                   |
| ----------------------------- | ---------------------------------- | ----------------------------------------- |
| Workshop                      | `/services/diy-consulting`         | `/lv/pakalpojumi/mi-darbnica`             |
| Workshop chat                 | `/chat?service=diy-consulting`     | `/lv/chat?service=diy-consulting`         |
| Payment status and scheduling | `/services/diy-consulting/booking` | `/lv/pakalpojumi/mi-darbnica/rezervacija` |

English pages use unprefixed routes. All Latvian pages for this offer start with `/lv`, including the workshop page, chat, and checkout return page. The remaining slugs are proposed. Keep translation scoped to this offer initially. Localize relevant navigation, the offer, checkout return and error states, the booking-link button, forms and buyer-facing policies. Keep the chosen language from landing page to appointment. The workshop language should be explicit even if the buyer changes the interface language. Stripe Checkout supports `en` and `lv`. Verify Cal.com invite language in the actual event configuration and show any additional localized scheduling instructions on the success page. [Stripe Checkout Session parameters](https://docs.stripe.com/api/checkout/sessions/create)

## Workshop header

Reuse the site’s header, linked Quantum Digital logo, and mobile menu. On workshop landing pages, show **EN / LV**, the theme switch, and the localized **Let’s talk** button in that order. The language switch links to the equivalent workshop page and marks the active language. The chat button opens workshop chat in the selected language. The logo links to the homepage, and the services link in the page body takes visitors to `/#services`.

## Workshop visuals

Reuse the homepage’s Q, blue materials, and treatment of light and dark backgrounds. Start with the Q and three original Blender forms drawn from familiar working objects. Together they show the progression from exploring an idea to making a first version.

| Form    | What the visitor sees                                                                                      |
| ------- | ---------------------------------------------------------------------------------------------------------- |
| Explore | Three transparent sheets with a few highlighted points and lines, arranged so the useful findings line up. |
| Plan    | A blueprint panel that lifts off the surface, with one gold marker showing the first step.                 |
| Build   | A frame assembled from interlocking blue modules, with a single gold piece fitted into place.              |

Prototype the forms as stills before deciding whether to animate them. Try a short sequence from Q to Explore to Plan to Build, using the homepage’s particle treatment if the silhouettes hold up. Use the same artwork for both languages. A strong still should work on mobile, with reduced motion, and in the two localized social previews.

## Link to services

Add a short, secondary section after the workshop examples or FAQs. Link to the homepage’s services section at `/#services`. On the Latvian page, make it clear that the destination is in English.

> **Prefer help building it?** I also design and build websites, custom software, and AI workflows for businesses. **Explore my services.**

## Social previews

Give the workshop two dedicated social preview images with the same visual identity and native copy for each audience. Use a short title and a clear no-coding message that remains readable at feed size. Serve each page’s image at its own absolute URL, set localized Open Graph and Twitter metadata, and keep the preview focused on the workshop. The existing site-wide preview is the fallback for other pages.

## Implementation phases

### Phase 1 · Define the offer and prepare the pilot

- [ ] Confirm the workshop name, calculate the time budget for the €149 pilot, and set a weekly limit and minimum regional price. Confirm the proposed two-person limit for the pilot.
- [ ] Write the English and native Latvian copy, a sample one-page plan, the reusable session agenda, and a short intake.
- [ ] Define how long a buyer has to book, minimum notice, rescheduling, cancellation, refunds, no-shows, and what happens if Rudolfs needs to cancel.
- [ ] Confirm how company details, VAT, tax display, receipts, and invoices should work with the accountant before accepting payments.
- [ ] Set up a dedicated Cal.com workshop event and a shared calendar schedule so paid and free calls respect the same busy times. Check buffer time and whether to carry over the existing next-day minimum notice.
- [ ] Test the Workshop event through both the private link and the ordinary event URL in a signed-out browser. If the ordinary URL still accepts bookings, verify a Cal.com configuration that prevents unpaid confirmations before launching. Hiding an event removes it from the profile. Anyone holding a private link can use it. [Cal.com private links](https://cal.com/features/private-links)

### Phase 2 · Build the service pages and Stripe Checkout

- [ ] Build the EN and LV routes using shared layout and localized content. Add an **EN / LV** switch in the workshop header that links to the equivalent page, route-aware document language, translated metadata, reciprocal hreflang, self-canonicals, and sitemap entries for the public pages.
- [ ] Prototype the Q and three original workshop forms in Blender. Review the stills on the site’s light and dark backgrounds before deciding whether to add a short particle sequence.
- [ ] Reuse the shared header and mobile menu for the workshop landing pages. Render the language switch, theme switch, and localized workshop chat button in that order.
- [ ] Add a secondary services link in English and Latvian. Link to `/#services` and label the English destination on the Latvian page.
- [ ] Create separate EN and LV 1200 × 630 workshop social previews, set each page’s image URL, alt text and localized metadata, and check rendered unfurls.
- [ ] Add the workshop to the main chat’s service context. Offer times and book free consultations through the existing flow. Recommend the workshop for learning and DIY requests and always link to the English workshop landing page. Keep the workshop chat entry point on the workshop pages.
- [ ] Reuse the chat UI and conversation logic for both workshop chat routes. Support direct visits and reloads at `/lv/chat?service=diy-consulting` with Latvian interface copy and assistant replies. Reuse Rudolfs’s approved background and work information. Write starter prompts for the four example goals and use the same published offer details across the page and both chat contexts. Refer visitors to the page for their applicable regional price.
- [ ] Configure workshop chat’s two paths. Send workshop buyers to the localized purchase page and send visitors who want to hire Rudolfs to `/#services`. Give this chat only the workshop-specific actions, with payment and booking enforcement on the server. Keep workshop appointments behind paid scheduling. Cover the existing free chat and MCP paths in regression tests.
- [ ] Launch the pilot with direct links. Review whether to add a quiet homepage link based on visitor feedback and the workshop’s fit with the existing service positioning.
- [ ] Create hosted Checkout Sessions from the Cloudflare Worker using the server-selected Stripe Price, a Convex order ID, the chosen locale, and same-language success and cancellation destinations. Check that the price and the payment methods shown match the offer.
- [ ] Register Stripe’s webhook directly against a Convex HTTP action in `convex/http.ts`. Verify the signature against the raw request body with the webhook signing secret stored in Convex. Validate the session’s order, price, currency, mode, and payment status and record the result through an idempotent internal mutation. Handle delayed success and failure if delayed payment methods are enabled. [Convex HTTP actions](https://docs.convex.dev/functions/http-actions) · [Stripe Checkout fulfillment](https://docs.stripe.com/checkout/fulfillment)

- [ ] Configure ParityDeals on the workshop product. Verify its offer lookup and discount application with the app’s server-created Checkout Sessions. Record the selected offer and expected payable amount in the Convex order, then validate the resulting Stripe payment against that order before releasing the booking link. [ParityDeals on Stripe](https://marketplace.stripe.com/apps/paritydeals)

### Phase 3 · Show the paid booking link and hand off to Cal.com

- [ ] Create a private link via `POST /v2/event-types/{eventTypeId}/private-links` with the Workshop event ID, `cal-api-version: 2024-09-04`, a server-only Cal.com Bearer API key, and `maxUsageCount: 1`. Store the returned `data.linkId` and `data.bookingUrl` in Convex. Show Cal.com’s returned URL directly. [Cal.com create-private-link API](https://cal.com/docs/api-reference/v2/event-types-private-links/create-a-private-link-for-an-event-type)
- [ ] Schedule link creation from the mutation that records verified payment. Claim work atomically by paid order so Stripe retries reuse the stored result. If Cal.com may have created a link but its response was lost, reconcile the attempt before issuing another link.
- [ ] On the localized success page, subscribe to an authorized Convex query using the browser’s order-scoped credential. Exchange the browser’s order session for a scoped credential server-side if needed. Show a short waiting state while the order is pending and reveal the link when Convex pushes the updated result. Keep success pages and booking URLs out of search indexes, caches, and analytics. [Convex React subscriptions](https://docs.convex.dev/client/react/overview)
- [ ] Let buyers reopen the success page in the same browser and recover the same link. Show a booking support reference if payment succeeded but the link is unavailable or they lose access to the page. Provide manual recovery through the existing support channel. Cal.com handles the attendee’s booking email and calendar invite.
- [ ] Verify Cal.com can add one guest to a single-use workshop booking and delivers the invitation. If guest entry is unavailable, have the primary attendee coordinate with the colleague or ask Rudolfs to add them to the same appointment.
- [ ] On refund, revoke any unused Cal.com link and reconcile any already booked appointment. Keep a way for Rudolfs to review paid orders and resolve booking issues. Use Cal.com’s booking and rescheduling flow for buyers. [Cal.com delete-private-link API](https://cal.com/docs/api-reference/v2/event-types-private-links/delete-a-private-link-for-an-event-type)

### Phase 4 · Validate and refine

- [ ] Test both languages on desktop and mobile, including full-price and regional-price purchases, the success page loading before the webhook, checkout abandonment, the buyer closing the tab after payment, same-browser recovery, duplicate and out-of-order webhooks, Cal.com link creation timing out, reuse after one booking, the Cal.com invitation, refunds before and after booking, and free chat and MCP booking regressions.
- [ ] Check that new visitors understand they can participate at any coding level, can pick one goal, and know what they will leave with and how soon they can book. Verify that main chat offers free consultation times, can book them, and links DIY visitors to the English workshop page. Verify the header switch opens the equivalent Latvian page. Test the workshop chat in both languages, including opening and reloading the Latvian URL, relevant questions about Rudolfs’s background, a request to hire him, and the path to checkout.
- [ ] Run a small pilot. Track checkout-to-booking conversion, the time required per session, and whether teams try the first task within a week. Use the results to adjust the scope, price, and copy before adding packages.
