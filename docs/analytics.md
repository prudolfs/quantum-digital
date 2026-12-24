# PostHog analytics

## Configuration

The owner's public `phc_` project token and managed browser ingestion host (`https://metrics.quantumdigital.website`) are configured in `wrangler.jsonc` as `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST`. They are browser configuration, not Convex environment variables or Cloudflare secrets. A PostHog personal API key (`phx_`) must never be used here. See [PostHog's public-token guidance](https://posthog.com/docs/privacy).

These two keys are included in the explicit Vite public allow-list and the guarded release build. Cloudflare Workers Builds environment variables can override them; changing them requires rebuilding and deploying. Empty both build variables to disable browser analytics. Configure a separate project or leave analytics disabled for branch previews if preview traffic should not mix with production.

The server-side confirmed inquiry integration defaults to the same public project token and EU host in `shared/inquiry-event.ts`. Convex environment variables `POSTHOG_PROJECT_TOKEN` and `POSTHOG_HOST` override those defaults. Set `POSTHOG_PROJECT_TOKEN` to an empty string to disable server-side delivery, including on local/disposable Convex backends. Browser build overrides do not change the backend project. Vitest disables live backend delivery and the delivery tests mock ingestion. Deploy the Convex functions and the matching frontend privacy disclosure together to activate this change.

Analytics uses normal **cookie-based tracking**. It no longer sets `cookieless_mode` or sends `$cookieless_mode`; Cookieless server hash mode is not required for these events. The proxy forwards browser events to the existing EU project. The SDK stays unloaded until the visitor accepts analytics, then uses first-party cookie persistence with a 180-day expiry and no cross-subdomain tracking. No person profiles or identification are added.

The consent banner offers equally visible **Accept analytics** and **Reject analytics** buttons. It is hidden on admin routes and when browser privacy signals disable tracking. The chat version sits beneath the header, clear of the bottom composer. Cookie preferences in the footer and Privacy page reopen the controls. The choice is stored as `qd-analytics-consent:v1` in local storage; if storage is blocked, it is remembered for the current page only. Rejection means no cookie-based or cookieless capture. Withdrawing acceptance stops future capture and clears the SDK's tracking cookie. Consent changes synchronize across tabs. Events before acceptance are dropped, not replayed later; acceptance captures the current public route once. See [PostHog's React consent guidance](https://posthog.com/tutorials/react-cookie-banner).

Ordinary loopback development and browser tests skip analytics, even with Wrangler's public defaults. To inspect local analytics deliberately, set `VITE_SITE_URL` to the exact local origin and use a separate test project. PostHog's setup screen/project settings provide the project token and host. The production project is EU; US projects would instead use `https://us.i.posthog.com`.

## Reverse proxy

Browser analytics uses the PostHog-managed proxy at `https://metrics.quantumdigital.website`, backed by a DNS-only CNAME in Cloudflare. The SDK sets `ui_host` to `https://eu.posthog.com`. The production CSP derives its connection allowlist from `VITE_POSTHOG_HOST`. Convex sends confirmed inquiry events directly to `https://eu.i.posthog.com`. If Workers Builds has a `VITE_POSTHOG_HOST` override, update or remove it before rebuilding. After deployment, accept analytics and check for a request to the proxy and a matching event in PostHog Live Events. See [PostHog’s managed proxy setup](https://posthog.com/docs/advanced/proxy).

## Events

| Event                         | Trigger                                                                                    | Properties                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `$pageview`                   | Initial public route and client-side pathname navigation                                   | `page_path`, standard `$current_url`, `$host`, `$pathname`                     |
| `$pageleave`                  | Browser leaves a tracked document                                                          | `page_path`, SDK previous-page duration and scroll depth                       |
| `$web_vitals`                 | Browser reports performance metrics for an eligible document load                          | `page_path`, available FCP, LCP, INP and CLS measurements                      |
| `chat_started`                | First visitor message in an empty conversation                                             | `page_path`                                                                    |
| `chat_off_topic_attempt`      | Validated live off-topic tool result, once per assistant response                          | `page_path`, `severity: warning`, `category: off_topic`                        |
| `chat_booking_attempted`      | Visitor submits a valid meeting booking form                                               | `page_path`                                                                    |
| `chat_booking_confirmed`      | Booking API returns an accepted receipt                                                    | `page_path`                                                                    |
| `chat_booking_pending`        | Booking API returns a pending receipt                                                      | `page_path`                                                                    |
| `workshop_checkout_attempted` | Visitor submits the AI Guidance checkout form                                              | `page_path`                                                                    |
| `inquiry_requested`           | First successfully produced contact form or conversational inquiry draft in a conversation | `page_path`, `source`                                                          |
| `inquiry_reviewed`            | A new validated draft reaches review, from the contact form or assistant                   | `page_path`, `source`                                                          |
| `inquiry_submit_attempted`    | Visitor explicitly confirms submission                                                     | `page_path`, `source`                                                          |
| `inquiry_submitted`           | Website receives a successful saved receipt with an inquiry ID                             | `page_path`, `source`                                                          |
| `chat_inquiry_submitted`      | Convex saves a newly confirmed inquiry                                                     | All saved inquiry fields, `inquiry_id`, `submitted_at`, `page_path`, `is_test` |
| `inquiry_submission_failed`   | Confirmation fails; draft remains retryable                                                | `page_path`, `source`                                                          |

`source` is only `contact_form` or `conversation`. Request counts once per active conversation; each distinct reviewed/submitted draft counts once per browser lifecycle. IDs used for local deduplication are never sent. Restored tool results and saved receipts do not count as new requests or submissions. Restart allows a new request funnel.

Page views fire on pathname changes, including the English and Latvian AI Guidance landing and chat pages. Their SDK metadata retains the full URL, including query strings and fragments. Admin, booking status pages, and unknown non-work routes are excluded. The six approved work paths retain their slug; other work paths use `/work/:slug`. The next page view carries the SDK's previous-page engagement properties for in-app navigation. The SDK emits `$pageleave` when the document is left. Web Vitals use a bundled SDK extension, with element attribution disabled, and only send while the measured document path matches the active public route. Both events require analytics consent.

In PostHog Funnels, use chat page view (`page_path` is `/chat` or `/lv/chat`) → `chat_started` → `inquiry_requested` → `inquiry_reviewed` → `inquiry_submitted`. Use `chat_booking_attempted` → `chat_booking_confirmed` for meetings and chart `chat_booking_pending` separately. For AI Guidance, use landing-page view → `workshop_checkout_attempted` and break down by `page_path` to compare locales and chat vs. landing checkout. Checkout attempts record intent before redirecting to Stripe. Use Stripe for payment totals.

For content engagement, combine `$pageview` and `$pageleave` in a Trends action, aggregate `$prev_pageview_duration` in seconds, and break down by `$prev_pageview_pathname`. Click-based bounce signals are limited because general click autocapture is disabled. See [PostHog’s time-on-page guide](https://posthog.com/tutorials/time-on-page) and [Web Analytics dashboard guide](https://posthog.com/docs/web-analytics/dashboard).

## Privacy and resilience

Consent is the collection gate. After acceptance, the application sends the SDK's standard metadata: full page URLs, referrers, campaign parameters, browser/OS/device/screen information, visitor/device/session IDs, and ordinary exception metadata. A send-time check enforces consent and public routes. IP processing and GeoIP enrichment are enabled so new visits can populate the country map. Existing events captured with GeoIP disabled are unchanged.

Browser inquiry events describe only the action and its source. The separate `chat_inquiry_submitted` event sends the confirmed name, email, summary, optional timing/budget, source, status, update time, inquiry ID, and submission time from Convex. It runs upon explicit inquiry confirmation independently of optional browser analytics consent. It includes no chat transcript, session hash, or draft metadata, sets `is_test: false`, disables person profiles and GeoIP, and uses an inquiry-specific distinct ID. The confirmation UI and privacy page disclose this transfer. Automatic form capture, session replay, heatmaps, surveys, feature flags, and console capture remain disabled. Public route tracking and Do Not Track/Global Privacy Control handling remain in place for browser analytics. Rejecting or withdrawing browser consent prevents SDK initialization/capture and clears analytics cookies.

Browser analytics is best effort: blockers, offline browsers, or navigation can prevent delivery. The server event is scheduled atomically with the saved inquiry, only on its first confirmation. Failed ingestion retries after 30, 60, and 120 seconds with the same event UUID and submission timestamp for PostHog deduplication. Delivery stops after four failed attempts with a fixed error log that contains no inquiry fields. Convex's private inbox remains the authoritative inquiry record; delivery errors do not undo a saved inquiry. The implementation uses [PostHog's capture API](https://posthog.com/docs/api/capture).

## Basic crash reporting

The existing EU project receives `$exception` events through the SDK's standard `captureException(error)` method. Public route error boundaries, uncaught errors and unhandled promise rejections are reported after analytics acceptance. Original error messages, stack traces, and SDK error metadata are preserved without a custom property filter. Reports are deduplicated and capped at ten per page lifetime. Admin routes, privacy opt-outs and ordinary local development remain excluded. The application's listeners perform the automatic uncaught-error/rejection reporting, so SDK exception autocapture stays disabled to avoid duplicate reports. Server-side failures stay in Cloudflare observability.

No extra token is needed. The Error Tracking setup/empty state alone does not prove that the browser integration is missing: reporting happens when an accepted visitor has an exception. After deployment, open a public page, accept analytics, and run this deliberately labelled verification in the browser console:

```js
window.dispatchEvent(new Event('qd:verify-error-tracking'))
```

This sends one `PostHog setup verification` exception marked `is_error_tracking_verification: true`, without crashing the app. Look for `$exception` in the EU project's live event stream, then in Error Tracking after processing. Resolve the verification issue after checking it. If the event appears but no issue follows, inspect Error Tracking ingestion/suppression rules in the dashboard. If no event appears, check consent, privacy signals, browser blockers, network ingestion responses, and that you are viewing the same EU project. No automatic fake errors are sent on page visits.

If new visits still lack country data, check the project's GeoIP transformation and any property filters. The dashboard can discard stored IP addresses while still using them for GeoIP enrichment. See [PostHog data-storage controls](https://posthog.com/docs/privacy/data-storage) and [error tracking troubleshooting](https://posthog.com/docs/error-tracking/troubleshooting). Source maps can be added later for readable production source locations; this change preserves the SDK stack trace but does not upload maps.

## Verification

Unit checks exercise standard metadata, public route tracking, consent gating and withdrawal, deduplication without transmitting inquiry IDs, privacy signals, local exclusions, and analytics failures. Browser checks intercept all PostHog ingestion and use synthetic inquiries. They verify no capture/tracking cookies before acceptance or after rejection, remembered preferences, withdrawal clearing cookies, stable random visitor/device/session IDs and a matching device ID in the identity cookie across navigation and reload, required page-view metadata, both inquiry funnels, failed confirmation/retry, restoration, inquiry fields not being added to custom events, and browser privacy signals. No test sends events to the live project or submits real inquiries.

The opt-in browser check requires an isolated preview built with its exact loopback origin, for example `VITE_SITE_URL=http://127.0.0.1:3026 pnpm build`. Start preview on that port, then run `ANALYTICS_E2E_LOCAL=1 pnpm exec playwright test e2e/analytics.spec.ts` with a config pointing at that preview. All PostHog requests are intercepted. The check emulates a normal visitor identity because the SDK intentionally filters automated browsers; production keeps that bot filter. Rebuild using `pnpm deploy:check` afterwards to restore production public settings before deployment.

## Troubleshooting page views

`capture_pageview: false` disables automatic capture; `SiteAnalytics` calls `captureAnalytics('$pageview')` on public route changes and when consent becomes accepted, which calls the SDK manually. Do not enable automatic page views as well.

After deploying this cookie-mode build, accept analytics and inspect the event stream for `$pageview`. It should have a random `distinct_id` and `$device_id`, valid UUIDv7 `$session_id`, standard `$current_url`/`$host`/`$pathname`, and the browser User-Agent. It must not contain `$cookieless_mode` or a `cookieless_` identity. Existing cookieless events are historical and do not become cookie-mode events retroactively. A previously accepted cookie-mode browser keeps its identity across reloads; the choice can be changed through Cookie preferences.

If live events exist but the dashboard remains zero, clear date/domain/test-account/bot filters and verify that the same EU project receives the events. Users who reject analytics or send privacy opt-out signals are intentionally excluded. The online indicator, event counts, unique visitors, and person profiles are different metrics; this integration still disables person profiles. The prior [reported cookieless aggregation/classification issue](https://github.com/PostHog/posthog/issues/88350) explains the reason for leaving cookieless mode, not the expected behavior of the new cookie-based events.

A null `$device_id` on older events came from our property filter, which stripped the SDK field even when the identity cookie was valid. New events retain the standard SDK UUID; historical events are unchanged. Missing `$device_id` alone does not prove broken persistence or explain a zero visitor count. PostHog’s [overview query](https://github.com/PostHog/posthog/blob/master/products/web_analytics/backend/hogql_queries/web_overview.py) counts distinct event person IDs and requires valid session IDs. Check the deployed build, date/host/test-account filters, and session metadata if counts remain zero.
