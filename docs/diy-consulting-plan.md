# DIY consulting for small and midsize businesses

## The offer

**Build it with AI. Learn by doing.**

**Veidojiet ar MI. Īstenojiet ideju.**

A hands-on workshop for founders testing an offer, business owners improving a workflow and people learning AI through a personal project. **No coding skills required.** In Latvian, use **Programmēšanas prasmes nav nepieciešamas.** Participants with coding experience are welcome. Rudolfs guides the client through one goal and adapts the tools and technical depth to their experience.

Start with one 60-minute session priced per business. A business owner or team lead can attend solo or bring one colleague who will help carry out the plan. Treat this two-person limit as a pilot proposal. Both participants work on the same goal and share one takeaway. Pilot the same offer in English and Latvian. Test a base price of **€149 per business** for the pilot, including preparation and follow-up. Use Cloudflare’s country signal to select the €149 base Price or a €119.20 regional Stripe Price for Latvia and the 96 other countries and territories whose 2025 World Bank GDP price-level index is at least 20% below Latvia’s. Cloudflare identifies the visitor’s country. Other markets and unknown locations use €149. [World Bank price-level index](https://data.worldbank.org/indicator/PA.NUS.GDP.PLI) Apply the same pricing rules on the English and Latvian pages. Display the applicable price, currency, duration, and deliverables before checkout.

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

## Landing page copy and visuals

Both language versions use the homepage’s full-height cursor effects and start with the animated Q. It morphs through Explore, Plan and Build using particle targets generated from the card models by `scripts/workshop-particles.py`. Reduced motion shows the static Q. The hero footnote links to workshop ideas. Cal.com enforces the 24-hour minimum notice. The opening explains what the buyer will do in 60 minutes and what they can take back to work the next day. The price and payment action sit beside an option to ask about the workshop.

Use the homepage’s animated second headline line and QD / 01 artwork captions. The regional offer shows the discounted amount, percentage saved and original price. Use triangles behind the workshop stages and diamonds behind the experience section. These two sections also use the Selected work surface in light mode. Keep ideas, examples and the FAQ plain.

Buyers bring a real business problem or an idea they want to build. The illustrated stages cover research, planning and a hands-on trial. The actual work depends on the person’s goal and technical experience. The three sample plans show business decisions about demand for a new offer, customer enquiries and spreadsheet handovers.

**Who you’ll work with** introduces Rudolfs’s engineering background and links to Selected work and services. The FAQ explains preparation, experience, outcomes, guests and scheduling. The localized **A good place to start** footer opens workshop chat.

The English and Latvian page copy lives in `shared/workshop.ts`.

## Workshop chat and discovery

The main **Let’s talk** chat offers available times and books free consultations. It also knows about the workshop alongside Rudolfs’s other services. Recommend it when visitors want to learn, build something themselves, or get guidance before trying AI in their business. Always link to the English workshop page at `/services/diy-consulting`. Its header uses an **EN / LV** switch between the two workshop pages. The workshop page introduces the offer and gives visitors the choice to book or ask the workshop assistant a question.

The workshop page offers **Pay and book the workshop** and **Ask about the workshop**. The second action opens workshop chat at `/chat?service=diy-consulting` in English or `/lv/chat?service=diy-consulting` in Latvian. Both URLs reuse the existing chat UI and logic. The route sets the language for the interface and assistant, and the service parameter sets the workshop context. It shares the main chat’s approved information about Rudolfs’s background, experience, and work. Use that information when relevant and keep the conversation centered on the workshop. Help visitors pick one achievable goal and answer questions about fit and format. When the paid workshop fits, link to the workshop page in their selected language so they can pay before scheduling. When hiring Rudolfs to build the project fits better, link to the homepage’s services section at `/#services`. Give buyers a way to carry a short project summary into their intake with explicit consent.

During the pilot, leave the existing free general intro call available through its usual entry points. The workshop flow starts with direct purchase or chat, without a dedicated free prep call. Collect preparation details after payment. Review actual chat questions before deciding whether any buyers need a separate conversation.

The workshop can start as a standalone page shared through direct outreach, social posts, and referrals. Treat a homepage link as a pilot decision. If the offer shows demand, try a short link near the existing services or contact section before considering a dedicated card.

## Customer journey

1. Open the English or Latvian workshop page and see the price, outcomes, and next available date or scheduling window in the visitor’s time zone. Before charging, explain how to get help or a refund if none of the available times works.
2. Optionally ask the workshop assistant about fit, then pay once through Stripe Checkout. Stripe returns the buyer to the localized Quantum Digital success page. The page subscribes to the order in Convex and shows **Choose a time on Cal.com** as soon as the Stripe webhook has been processed and the link is ready.
3. Open the private link and book on the dedicated Workshop event. The buyer can share the single-use link with the person who will attend. The primary attendee books once and can add one colleague to the same appointment through Add guests. Cal.com sends calendar invitations after Rudolfs approves the request. Quantum Digital shows the link on the success page without sending a separate booking-link email.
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

[Pilot materials and decisions](diy-consulting-pilot.md)

- [x] Draft the offer name, €149 time budget, weekly capacity, minimum regional price, and two-person format for review.
- [x] Write the English and Latvian copy, sample one-page plan, reusable session agenda, and short intake.
- [x] Draft booking, notice, rescheduling, cancellation, refund, and no-show terms for review.
- [x] Create and hide the dedicated Cal.com Workshop links. Rudolfs confirmed setup.
- [x] Add the Stripe sandbox secret key for local Checkout development. Rudolfs confirmed setup.

### Phase 2 · Build the service pages and Stripe Checkout

- [x] Build the EN and LV routes using shared layout and localized content. Add an **EN / LV** switch in the workshop header that links to the equivalent page, route-aware document language, translated metadata, reciprocal hreflang, self-canonicals, and sitemap entries for the public pages.
- [x] Prototype the Q and three original workshop forms in Blender. Review the stills on light and dark backgrounds. Use the Q and stills for the pilot.
- [x] Reuse the shared header and mobile menu for the workshop landing pages. Render the language switch, theme switch, and localized workshop chat button in that order.
- [x] Add a secondary services link in English and Latvian. Link to `/#services` and label the English destination on the Latvian page.
- [x] Create separate EN and LV 1200 × 630 workshop social previews, set each page’s image URL, alt text and localized metadata, and check rendered unfurls.
- [x] Add the workshop to the main chat’s service context. Offer times and book free consultations through the existing flow. Recommend the workshop for learning and DIY requests and always link to the English workshop landing page. Keep the workshop chat entry point on the workshop pages.
- [x] Reuse the chat UI and conversation logic for both workshop chat routes. Support direct visits and reloads at `/lv/chat?service=diy-consulting` with Latvian interface copy and assistant replies. Reuse Rudolfs’s approved background and work information. Write starter prompts for the four example goals and use the same published offer details across the page and both chat contexts. Refer visitors to the page for their applicable regional price.
- [x] Configure workshop chat’s two paths. Send workshop buyers to the localized purchase page and send visitors who want to hire Rudolfs to `/#services`. Give this chat only the workshop-specific actions, with payment and booking enforcement on the server. Keep workshop appointments behind paid scheduling. Cover the existing free chat and MCP paths in regression tests.
- [x] Create hosted Checkout Sessions from the Cloudflare Worker using the server-selected Stripe Price, a Convex order ID, the chosen locale, and same-language success and cancellation destinations. Check that the price and the payment methods shown match the offer.
- [x] Deploy the Stripe webhook handler as a Convex HTTP action in `convex/http.ts`. Register a sandbox webhook destination for this project and set its signing secret in the Convex dev deployment. Verify the signature against the raw request body with the webhook signing secret stored in Convex. Validate the session’s order, price, currency, mode, and payment status and record the result through an idempotent internal mutation. Handle delayed success and failure if delayed payment methods are enabled. [Convex HTTP actions](https://docs.convex.dev/functions/http-actions) · [Stripe Checkout fulfillment](https://docs.stripe.com/checkout/fulfillment)

- [x] Select the Stripe Price on the server from Cloudflare’s `request.cf.country`. Use the same country rules for EN and LV. Store the selected Price ID and expected amount in Convex and verify the Stripe payment against the order. [Cloudflare geolocation](https://developers.cloudflare.com/workers/examples/geolocation-hello-world/) · [Stripe Prices](https://docs.stripe.com/api/prices)
- [x] Apply the World Bank 2025 eligibility list, include Latvia as a pilot exception, and configure the €119.20 Stripe Price in the Worker sandbox.
- [x] Verify a complete discounted sandbox checkout using simulated Cloudflare geolocation for Latvia. Both language pages displayed €119.20, and Stripe Sandbox accepted a card payment at that price.
- [x] Confirm that the completed Stripe sandbox card payment reached the registered Convex webhook and that the checkout return page showed the buyer’s order as paid.

### Phase 3 · Show the paid booking link and hand off to Cal.com

- [x] Verify Cal.com conflict calendars, booking notice, and buffer. The Workshop uses the default Europe/Riga schedule and checks the selected primary calendar for conflicts. It requires 24 hours’ notice and has no buffer before or after a booking.
- [x] Test the private and ordinary Workshop URLs in a signed-out browser. The paid private URL opens the Workshop, and the ordinary URL still reaches the booking form and its Confirm button while the event is hidden. [Cal.com private links](https://cal.com/features/private-links)
- [x] Enable **Requires confirmation** for every Workshop request. Verified the notice on the ordinary signed-out URL and the pending state on a paid private booking. The test booking became accepted only after host approval, and the used private URL then returned HTTP 404. [Cal.com host approval](https://cal.com/features/requires-confirmation)
- [x] Create a private link via `POST /v2/event-types/{eventTypeId}/private-links` with the Workshop event ID, `cal-api-version: 2024-09-04`, a server-only Cal.com Bearer API key, and `maxUsageCount: 1`. Store the returned `data.linkId` and `data.bookingUrl` in Convex. Show Cal.com’s returned URL directly. A Sandbox payment produced a single-use link that opened signed out. [Cal.com create-private-link API](https://cal.com/docs/api-reference/v2/event-types-private-links/create-a-private-link-for-an-event-type)
- [x] Schedule link creation from the mutation that records verified payment. Claim work atomically by paid order so Stripe retries reuse the stored result. If Cal.com may have created a link but its response was lost, reconcile the attempt before issuing another link.
- [x] On the localized success page, subscribe to an authorized Convex query using the browser’s order-scoped credential. Exchange the browser’s order session for a scoped credential server-side if needed. Show a short waiting state while the order is pending and reveal the link when Convex pushes the updated result. Verified the localized checkout return and live refund update in English and Latvian. Keep success pages and booking URLs out of search indexes, caches, and analytics. [Convex React subscriptions](https://docs.convex.dev/client/react/overview)
- [x] Let buyers reopen the success page in the same browser and recover the same link. Show a booking support reference if payment succeeded but the link is unavailable or they lose access to the page. Provide manual recovery through the existing support channel. Cal.com handles the attendee’s booking email and calendar invite.
- [x] Verify that the private Workshop booking form offers **Add guests** so the buyer can include a colleague. If guest entry is unavailable, ask Rudolfs to add the colleague to the same appointment.
- [x] Submit a controlled Cal.com booking with a guest. Cal.com lists both addresses on the accepted appointment.
- [x] Verify delivery to both the primary attendee and the guest. Rudolfs confirmed both invitations arrived in Gmail.
- [x] On refund, revoke any unused Cal.com link and reconcile any already booked appointment. Keep a way for Rudolfs to review paid orders and resolve booking issues. Use Cal.com’s booking and rescheduling flow for buyers. A Sandbox refund removed the link in the open browser and Convex recorded successful revocation. For the booked test, we canceled the appointment in Cal.com, refunded the full €119.20 in Stripe Sandbox and verified link revocation and refund review in Convex. [Cal.com delete-private-link API](https://cal.com/docs/api-reference/v2/event-types-private-links/delete-a-private-link-for-an-event-type)

#### Phase 3 · Stripe setup and order recovery

Set `CAL_WORKSHOP_EVENT_TYPE_ID` and the server-only `CAL_WORKSHOP_API_KEY` in the Convex development deployment. The dedicated Workshop event is `8306792`. Register a Snapshot destination in each Stripe mode at `https://peaceful-koala-818.convex.site/stripe/workshop` for `checkout.session.completed` and `charge.refunded`. Store the two distinct signing secrets in Convex as `STRIPE_WEBHOOK_SECRET_TEST` and `STRIPE_WEBHOOK_SECRET_LIVE`.

- Local development uses `STRIPE_SECRET_KEY=sk_test_…` and the sandbox `STRIPE_WORKSHOP_PRICE_ID` (€149) and `STRIPE_WORKSHOP_REGIONAL_PRICE_ID` (€119.20) in the ignored `.dev.vars` file.
- For live checkout, set the two one-time EUR live price IDs in `wrangler.jsonc` and the live `STRIPE_SECRET_KEY` in the Cloudflare Worker’s runtime secrets. Keep the key out of Git. The Worker derives the mode from the key and checks the session against that mode. Release the Convex changes before deploying the Worker.
- Both modes use the same Cal.com workshop event. Only orders with `livemode: true` represent real payments. Older records without the field are sandbox orders.

- Before approving a Workshop request, match the attendee to an unused, paid live Stripe order and check for refunds. If the buyer delegated attendance, confirm the attendee with the purchaser. Record the Cal.com booking UID in the Stripe payment metadata so the same payment cannot be approved twice by mistake. Decline unmatched requests. Cal.com applies this approval step to ordinary and private links.
- To recover a paid order, use the buyer’s booking support reference to run `workshopCal:findOrder` in the Convex dashboard. Verify the buyer through the payment and purchaser email in Stripe before sharing a link. A normal same-browser reopening uses the checkout cookie, which lasts 30 days.
- If an order needs review, check the Workshop private-link list in Cal.com before issuing anything. Use the event ID and time recorded on the order to reconcile the attempt. If you can identify the original link, run `workshopCal:finishLink` with its exact Cal.com link ID and URL. If you can confirm no usable link was created, run `workshopCal:reconcileMissingLink` with the order ID and `noLinkConfirmed: true`. Leave ambiguous matches in review. [Cal.com list-private-links API](https://cal.com/docs/api-reference/v2/event-types-private-links/get-all-private-links-for-an-event-type)
- A full refund removes access on the return page immediately and queues revocation of any issued private link. Partial refunds preserve the booking. If revocation needs review, check whether the link still exists in Cal.com and retry `workshopCal:revokeLink` if needed. If you verify the link was already removed, record that via `workshopCal:finishRevocation` with `removed: true`.
- Check the Workshop bookings in Cal.com when reviewing any full refund. If a buyer already booked, verify the appointment against the purchaser before canceling it in Cal.com. Record completion with `workshopCal:reviewRefund`. For normal booked appointments, let buyers use the rescheduling link from Cal.com.

### Phase 4 · Validate and refine

#### Refine the workshop landing pages

- [x] Update both heroes around one real business problem or idea, a private 60-minute working session and a concrete example to try together.
- [x] Explain research, planning and trying an approach, including tool choice, trade-offs and options for different levels of coding experience.
- [x] Replace tutorial-style samples with three business stories and keyboard-accessible tabs. Verify the active state, focus and touch layout in both languages and themes.
- [x] Introduce Rudolfs’s 15 years of engineering experience and early adoption of coding agents. Link to Selected work and services.
- [x] Add five localized questions with the homepage FAQ component.
- [x] Use PageReveals for grouped entrance fades and alternate patterned and plain sections. Check both themes, reduced motion and readability with JavaScript disabled.

#### Brief, validation and pilot

- [x] Require a bilingual brief on the Workshop event. Ask **“What would you like to build, improve, or figure out during the workshop?”** and invite optional details about tools already tried. A private booking after a €119.20 Stripe Sandbox checkout showed the complete goal and current tool in the host’s pending request. Rudolfs confirmed email receipt. We declined the test request, refunded the payment and verified revocation in Convex.
- [x] Verify €149 Stripe Sandbox checkout on English desktop and Latvian mobile. Check same-browser recovery, cross-browser denial, live refund updates and abandoned checkout in both languages. Phase 2 and 3 cover discounted purchases, single-use links, invitation delivery and refunds around a booking.
- [x] Verify duplicate payments, out-of-order refunds and lost Cal.com responses in automated tests. Check the language switch, Latvian chat reload and free consultation confirmation flow on desktop and mobile.
- [ ] Exercise the return page before webhook delivery and closing the tab immediately after payment. Repeat the purchase matrix across remaining language, price and device combinations.
- [ ] Verify live chat answers about Rudolfs, hiring and checkout in both languages. Check the main chat’s free availability and English workshop link, and run a controlled free chat and MCP booking regression.
- [ ] Check with new visitors that they can pick one goal, understand the expected outcome and know when they can book. Review whether the brief provides enough context to prepare for real sessions.
- [ ] Confirm how company details, VAT, tax display, receipts, and invoices should work with the accountant before accepting payments.
- [ ] Launch the pilot with direct links. Review whether to add a quiet homepage link based on visitor feedback and the workshop’s fit with the existing service positioning.
- [ ] Run a small pilot. Track checkout-to-booking conversion, the time required per session, and whether teams try the first task within a week. Use the results to adjust the scope, price, and copy before adding packages.
