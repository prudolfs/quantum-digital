import { ActionIcon } from '@/components/action-icon'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { ChatLink } from '@/components/chat-link'
import { ConversationSection } from '@/components/conversation-section'
import { HorizontalSection } from '@/components/horizontal-section'
import { FaqItem } from '@/components/faq-item'
import { Hero } from '@/components/hero'
import { WorkModel } from '@/components/work-model'
import { guidanceArt, learnArt, partnershipArt } from '@/lib/work-model-config'
import { WorkCard } from '@/components/work-card'
import { ServiceArt } from '@/components/service-art'
import { engagements } from '@/content/site'
import { pageHead } from '@/lib/seo'
import { loadPublishedContent } from '@/server/content'
import { servicePageRoute } from '../../shared/service-pages'

export const Route = createFileRoute('/')({
  loader: () => loadPublishedContent(),
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.settings.homeTitle ?? 'Quantum Digital',
      loaderData?.settings.homeDescription ??
        'Product Engineering & Applied AI',
      '/',
    ),
  component: HomePage,
})

function HomePage() {
  const { caseStudies, services, settings } = Route.useLoaderData()
  return (
    <>
      <Hero description={settings.heroDescription} />
      <HorizontalSection id="work" heading="work-heading">
        {(controls) => (
          <div className="section-shell">
            <div className="section-intro">
              <div className="work-intro-row">
                <p className="eyebrow">01 / Selected work</p>
                {controls}
              </div>
              <h2 id="work-heading" className="marketing-title">
                The work behind
                <br />
                the words.
              </h2>
              <p className="body-copy">
                Mobile products, business workflows, and practical AI. A closer
                look at what each application needed and how the work came
                together.
              </p>
            </div>
            {caseStudies.length ? (
              <div
                className="work-grid horizontal-track"
                tabIndex={0}
                role="region"
                aria-label="Selected work cards"
              >
                {caseStudies.map((study) => (
                  <WorkCard key={study.slug} study={study} />
                ))}
              </div>
            ) : (
              <div className="work-empty">
                <span className="work-empty__mark" aria-hidden="true">
                  →
                </span>
                <div>
                  <h3>Case studies are on the way.</h3>
                  <p className="body-copy">
                    I’m preparing a selection of work with the context and
                    details I can share publicly. In the meantime, we can
                    discuss your project and relevant experience in a
                    conversation.
                  </p>
                  <ChatLink />
                </div>
              </div>
            )}
          </div>
        )}
      </HorizontalSection>
      <section
        id="services"
        className="marketing-section section-pattern section-pattern--triangles"
        aria-labelledby="services-heading"
      >
        <div className="section-shell">
          <div className="section-intro">
            <p className="eyebrow">02 / What I can help you build</p>
            <h2 id="services-heading" className="marketing-title">
              From an idea.
              <br />
              To something useful.
            </h2>
            <p className="body-copy">
              Product engineering and applied AI, shaped around what your
              business actually needs.
            </p>
          </div>
          <div className="service-grid">
            {services.map((service) => {
              const route = servicePageRoute(service)
              return (
                <article className="service-card" key={service.id}>
                  <div className="service-card__visual">
                    <span className="service-number">{service.number}</span>
                    <ServiceArt theme={service.art} />
                    <span className="illustration-caption">
                      Conceptual illustration
                    </span>
                  </div>
                  <div className="service-card__body">
                    <p className="eyebrow">{service.theme}</p>
                    <h3>{service.title}</h3>
                    <p className="body-copy">{service.description}</p>
                    <p className="service-detail">{service.detail}</p>
                    {route && (
                      <Link
                        className="text-link service-detail-link"
                        to="/services/$slug"
                        params={{ slug: route.slug }}
                      >
                        Explore {route.label.toLowerCase()}
                        <ActionIcon icon={ArrowRight} />
                      </Link>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>
      <section
        id="approach"
        className="marketing-section"
        aria-labelledby="approach-heading"
      >
        <div className="section-shell approach-section">
          <div className="section-intro">
            <p className="eyebrow">03 / The approach</p>
            <h2 id="approach-heading" className="marketing-title">
              One connected view.
              <br />
              <span>
                From architecture
                <br />
                to deployment.
              </span>
            </h2>
          </div>
          <div className="approach-copy">
            <p className="body-copy">{settings.approachDescription}</p>
            <p className="body-copy">
              I work directly with founders and product teams, taking ownership
              across the stack. We start with the problem, make the tradeoffs
              explicit, and build towards something people can use.
            </p>
            <Link className="text-link" to="/about">
              Get to know the approach <ActionIcon icon={ArrowRight} />
            </Link>
          </div>
        </div>
      </section>
      <section
        id="engagements"
        className="marketing-section section-pattern section-pattern--diamonds"
        aria-labelledby="engagements-heading"
      >
        <div className="section-shell">
          <div className="section-intro engagement-intro">
            <div>
              <p className="eyebrow">04 / Working together</p>
              <h2 id="engagements-heading" className="marketing-title">
                A clear scope.
                <br />
                Or a longer partnership.
              </h2>
            </div>
            <div className="home-feature-art">
              <WorkModel art={partnershipArt} deferred />
            </div>
          </div>
          <div className="engagement-grid">
            {engagements.map((engagement) => (
              <article className="engagement-card" key={engagement.number}>
                <p className="eyebrow">
                  {engagement.number} / {engagement.label}
                </p>
                <h3>{engagement.title}</h3>
                <p className="body-copy">{engagement.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section
        id="ai-guidance"
        className="marketing-section"
        aria-labelledby="guidance-heading"
      >
        <div className="section-shell guidance-section">
          <div className="grid justify-items-start gap-5" data-page-reveal>
            <p className="eyebrow">05 / AI Guidance</p>
            <h2 id="guidance-heading" className="marketing-title">
              Make AI useful
              <br />
              <span>in your work.</span>
            </h2>
            <p className="body-copy">
              If you answer the same customer questions every day, is a saved
              reply enough, or would an AI assistant save you time?
            </p>
            <p className="body-copy">
              I’ll draw on over 15 years of building software to help you
              choose. Bring one task to a private hour online. We’ll test an
              approach together and put the next steps on one page.
            </p>
          </div>
          <div className="home-feature-art" data-page-reveal>
            <WorkModel art={guidanceArt} deferred />
            <Link
              className="text-link transition-colors"
              to="/services/ai-guidance"
            >
              Explore AI Guidance <ActionIcon icon={ArrowRight} />
            </Link>
          </div>
        </div>
      </section>
      <section
        id="learn"
        className="marketing-section"
        aria-labelledby="learn-heading"
      >
        <div className="section-shell guidance-section">
          <div className="grid justify-items-start gap-5" data-page-reveal>
            <p className="eyebrow">06 / Learn</p>
            <h2 id="learn-heading" className="marketing-title">
              Read a little.
              <br />
              <span>Try it out.</span>
            </h2>
            <p className="body-copy">
              How far will a ball travel if you double its speed? What happens
              when two search results arrive in the wrong order?
            </p>
            <p className="body-copy">
              These are my working notes on animation and physics, machine
              learning and software engineering. Each short article includes an
              experiment you can run right here.
            </p>
          </div>
          <div className="home-feature-art" data-page-reveal>
            <WorkModel art={learnArt} deferred />
            <Link className="text-link transition-colors" to="/learn">
              Browse the lessons <ActionIcon icon={ArrowRight} />
            </Link>
          </div>
        </div>
      </section>
      <section
        className="marketing-section"
        aria-labelledby="questions-heading"
      >
        <div className="section-shell">
          <div data-page-reveal>
            <p className="eyebrow">Before we begin</p>
            <h2 id="questions-heading" className="marketing-title">
              A few useful answers.
            </h2>
          </div>
          <div className="faq-list">
            {settings.questions.map((entry) => (
              <FaqItem
                key={entry.question}
                question={entry.question}
                answer={entry.answer}
              />
            ))}
          </div>
        </div>
      </section>
      <ConversationSection />
    </>
  )
}
