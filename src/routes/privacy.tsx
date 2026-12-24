import { createFileRoute } from '@tanstack/react-router'
import { pageHead } from '@/lib/seo'
import { AnalyticsPreferencesButton } from '@/components/site-analytics'
import { loadPublishedContent } from '@/server/content'

export const Route = createFileRoute('/privacy')({
  loader: () => loadPublishedContent(),
  head: () =>
    pageHead(
      'Privacy | Quantum Digital',
      'How Quantum Digital uses chat messages and confirmed project inquiries.',
      '/privacy',
    ),
  component: PrivacyPage,
})

const privacySections = {
  contact: 'Who receives your inquiry',
  'chat-data': 'While you chat',
  inquiries: 'Drafts and confirmed inquiries',
  'agent-connections': 'Agent connections',
  'meeting-bookings': 'Meeting bookings',
  'website-analytics': 'Website analytics',
  'essential-cookies': 'Cookies and abuse prevention',
}

function PrivacyPage() {
  const {
    settings: { contactEmail },
  } = Route.useLoaderData()
  return (
    <article className="privacy-page">
      <header className="privacy-header section-pattern section-pattern--hexagons">
        <p className="eyebrow">Your information</p>
        <h1 className="display-title" data-page-reveal>
          Chat & inquiry privacy
        </h1>
      </header>
      <div className="privacy-layout">
        <nav
          className="privacy-contents"
          aria-labelledby="privacy-contents-title"
        >
          <h2 id="privacy-contents-title">On this page</h2>
          <ul>
            {Object.entries(privacySections).map(([id, title]) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="privacy-sections">
          <section
            id="contact"
            aria-labelledby="contact-heading"
            data-page-reveal
          >
            <h2 className="section-title" id="contact-heading">
              {privacySections['contact']}
            </h2>
            <p className="body-copy">
              Quantum Digital is Rudolfs Pukitis’s independent engineering
              practice. Contact{' '}
              <a href={`mailto:${contactEmail}`}>{contactEmail}</a> about your
              information or to ask for its removal.
            </p>
          </section>
          <section
            id="chat-data"
            aria-labelledby="chat-data-heading"
            data-page-reveal
          >
            <h2 className="section-title" id="chat-data-heading">
              {privacySections['chat-data']}
            </h2>
            <p className="body-copy">
              Your messages are sent to the configured AI service through Vercel
              AI Gateway so the assistant can respond. Chat conversations and
              messages are stored in Convex so you can continue when you return
              using the same browser. Conversations expire after 30 days of
              inactivity and are removed by an hourly cleanup job.
            </p>
            <p className="body-copy">
              Restart chat deletes the current conversation’s messages;
              confirmed inquiries and their saved conversation copies remain
              separate. Please avoid sharing secrets, sensitive personal
              information, or confidential client material.
            </p>
          </section>
          <section
            id="inquiries"
            aria-labelledby="inquiries-heading"
            data-page-reveal
          >
            <h2 className="section-title" id="inquiries-heading">
              {privacySections['inquiries']}
            </h2>
            <p className="body-copy">
              When you ask to make an inquiry, the assistant prepares a
              temporary draft containing your name, email, project summary, and
              any timing or budget you choose to provide. Drafts expire after
              one hour and are removed by an hourly cleanup job. An inquiry is
              submitted only when you click the confirmation button.
            </p>
            <p className="body-copy">
              Confirmed details, submission time, and status are stored in
              Convex in the private admin inbox. A copy of all confirmed inquiry
              fields, including name, email, project summary, optional timing
              and budget, inquiry ID, source, status, and submission time, is
              also sent server-side to PostHog to track incoming requests. This
              happens when you confirm submission, independently of optional
              website analytics cookies. Chat transcripts are not included in
              PostHog.
            </p>
            <p className="body-copy">
              A copy of the visible conversation up to confirmation is saved
              with your inquiry in the private inbox. Rudolfs can request an
              AI-generated recap of that copy through the configured AI service
              via Vercel AI Gateway. Saved conversation copies and summaries
              follow the same retention as the inquiry and can be deleted with
              it. These details are used to review your request and follow up by
              email, and retained until they are no longer needed or you request
              removal.
            </p>
          </section>
          <section
            id="agent-connections"
            aria-labelledby="agent-connections-heading"
            data-page-reveal
          >
            <h2 className="section-title" id="agent-connections-heading">
              {privacySections['agent-connections']}
            </h2>
            <p className="body-copy">
              Your agent’s questions go to the configured AI service through
              Vercel AI Gateway. Convex keeps up to four exchanges with your
              temporary grant so your agent can ask follow-up questions.
              Availability checks send date ranges to Cal.com and store the
              offered times with the grant. Convex clears those exchanges and
              slots when access is revoked and removes expired grants in an
              hourly cleanup. Avoid sharing confidential project details or your
              access token.
            </p>
            <p className="body-copy">
              If you delegate booking to your agent, we bind that permission to
              the name and email address you provide. We send those details and
              your chosen time and time zone to Cal.com when the agent books.
              Convex keeps the booking reference and attendee email to prevent
              duplicates and help resolve uncertain outcomes. Resolved bookings
              are removed after the meeting retention period, and uncertain
              requests are kept until reviewed. Connection limits use hashed IP
              addresses, and booking limits use hashed email addresses.
            </p>
          </section>
          <section
            id="meeting-bookings"
            aria-labelledby="meeting-bookings-heading"
            data-page-reveal
          >
            <h2 className="section-title" id="meeting-bookings-heading">
              {privacySections['meeting-bookings']}
            </h2>
            <p className="body-copy">
              When you confirm a meeting in chat, your name, email address,
              chosen time, and time zone are sent to Cal.com to arrange the
              meeting. Your chat keeps the selected time and booking status so
              you can see the result when you return.
            </p>
          </section>
          <section
            id="website-analytics"
            aria-labelledby="website-analytics-heading"
            data-page-reveal
          >
            <h2 className="section-title" id="website-analytics-heading">
              {privacySections['website-analytics']}
            </h2>
            <p className="body-copy">
              PostHog helps measure public page visits, time on page, scroll
              depth, loading and responsiveness, and the steps from starting
              chat to submitting an inquiry, booking a meeting, or starting AI
              Guidance checkout. Analytics starts only after you accept
              analytics cookies. PostHog stores a first-party cookie with a
              random visitor/device ID and a session ID to count visits,
              including returning browsers, for up to 180 days. Your accept or
              reject choice is saved locally so you do not have to repeat it.
              You can change that choice below or through Cookie preferences in
              the footer. Rejecting stops future tracking and removes the
              analytics cookie; essential chat and admin cookies remain.
            </p>
            <p className="body-copy">
              PostHog receives the standard website analytics metadata: page
              URLs, referrers, campaign parameters, browser/device information,
              and approximate location inferred from your network IP address.
              Browser inquiry, booking, and checkout events describe the step
              taken without adding contact fields, booking details, payment
              details, or chat transcripts. The separate server-side confirmed
              inquiry event includes the fields described above. We also count
              requests identified as outside the assistant’s scope, without
              adding their question text to that analytics event.
            </p>
            <p className="body-copy">
              Session replay and automatic form capture are disabled. Do Not
              Track and Global Privacy Control signals are respected. With your
              analytics consent, PostHog also receives app error messages and
              stack traces through its standard error-reporting SDK.
            </p>
            <AnalyticsPreferencesButton />
          </section>
          <section
            id="essential-cookies"
            aria-labelledby="essential-cookies-heading"
            data-page-reveal
          >
            <h2 className="section-title" id="essential-cookies-heading">
              {privacySections['essential-cookies']}
            </h2>
            <p className="body-copy">
              Chat uses an essential HttpOnly cookie, renewed for 30 days, to
              restore your conversation and connect drafts to the visitor
              confirming them.
            </p>
            <p className="body-copy">
              Cloudflare Turnstile checks requests to help prevent automated
              abuse; its verification token is checked on the server before AI
              generation. Abuse prevention stores a salted hash of the network
              address and request counts for up to 24 hours, plus the cleanup
              interval. Admin authentication uses essential session cookies. The
              site does not add advertising trackers.
            </p>
          </section>
        </div>
      </div>
    </article>
  )
}
