import { Tabs } from '@base-ui/react/tabs'
import { FaqItem } from '@/components/faq-item'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  MessageSquare,
  Bot,
  Search,
  Workflow,
  MessageCircle,
  Globe2,
  ArrowDown,
} from 'lucide-react'
import { HeroArt, HeroEmphasis, useHeroMotion } from '@/components/hero'
import { ActionIcon } from '@/components/action-icon'
import { ConversationSection } from '@/components/conversation-section'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import {
  WorkshopCheckoutForm,
  type WorkshopCheckout,
} from '@/components/workshop-checkout-form'
import { buttonVariants } from '@/components/ui/button'
import {
  formatWorkshopPrice,
  workshopChatPaths,
  workshopCopy,
  workshopPrice,
  workshopSlug,
  type WorkshopLocale,
} from '../../shared/workshop'

export function WorkshopChatLink({
  locale,
  className,
}: {
  locale: WorkshopLocale
  className?: string
}) {
  return (
    <Link
      className={className}
      to={workshopChatPaths[locale]}
      search={{ service: workshopSlug }}
    >
      {workshopCopy[locale].talk} <ActionIcon icon={MessageSquare} />
    </Link>
  )
}

export function WorkshopPage({
  locale,
  checkout,
}: {
  locale: WorkshopLocale
  checkout: WorkshopCheckout
}) {
  const copy = workshopCopy[locale]
  const { root, enhance, reveal, copyReady } = useHeroMotion(
    copy.highlight.length,
  )
  const discount = Math.round((1 - checkout.amount / workshopPrice) * 100)
  const topicIcons = [Search, Workflow, Bot]
  return (
    <article className="work-story workshop-page">
      <header
        ref={root}
        className="hero-section"
        data-hero-sequence="workshop"
        aria-labelledby="hero-heading"
      >
        <div className="hero-layout">
          <div className="hero-copy" data-hero-copy-ready={copyReady}>
            <p className="eyebrow">
              <span className="status-dot" /> {copy.lead}
            </p>
            <h1
              aria-label={`${copy.headline} ${copy.highlight}`}
              id="hero-heading"
              className="hero-title"
            >
              {copy.headline}{' '}
              <HeroEmphasis text={copy.highlight} reveal={reveal} />
            </h1>
            <p className="body-copy work-hero-description hero-fluid-copy__description">
              {copy.description}
            </p>
            <div className="workshop-offer">
              <p className="workshop-price">
                <strong>{formatWorkshopPrice(checkout.amount, locale)}</strong>{' '}
                {locale === 'lv' ? 'par uzņēmumu' : 'per business'}
              </p>
              {discount > 0 ? (
                <p className="workshop-discount">
                  <Globe2 size={16} aria-hidden="true" />
                  {copy.discount} −{discount}%
                  <s>{formatWorkshopPrice(workshopPrice, locale)}</s>
                </p>
              ) : (
                <p className="chat-note">{copy.paymentNote}</p>
              )}
            </div>
            <div className="action-row hero-actions">
              <WorkshopCheckoutForm checkout={checkout} locale={locale} />
              <Link
                className={buttonVariants({ variant: 'outline', size: 'lg' })}
                to={workshopChatPaths[locale]}
                search={{ service: workshopSlug }}
              >
                {copy.ask} <ActionIcon icon={MessageSquare} />
              </Link>
            </div>
            {!checkout.enabled && (
              <p className="chat-note">{copy.unavailable}</p>
            )}
          </div>
          <HeroArt
            enhance={enhance}
            indexLabel={copy.artIndex}
            caption={copy.artCaption}
          />
        </div>
        <div className="hero-footnote section-shell">
          <span>{copy.format}</span>
          <a href="#workshop-topics">
            {copy.exploreTopics} <ArrowDown aria-hidden="true" size={14} />
          </a>
        </div>
      </header>
      <section id="workshop-topics" className="work-section">
        <div className="section-shell workshop-split">
          <div data-page-reveal>
            <h2>{copy.examples}</h2>
            <p className="body-copy">{copy.experience}</p>
            <p className="body-copy workshop-skills">{copy.skills}</p>
          </div>
          <div className="workshop-topics">
            {copy.topics.map(([title, detail], index) => {
              const Icon = topicIcons[index]!
              return (
                <section key={title} data-page-reveal>
                  <Icon aria-hidden="true" size={26} strokeWidth={1.6} />
                  <div>
                    <h3>{title}</h3>
                    <p className="body-copy">{detail}</p>
                  </div>
                </section>
              )
            })}
          </div>
        </div>
      </section>
      <section className="work-section workshop-process section-pattern section-pattern--triangles">
        <div className="section-shell">
          <h2 data-page-reveal>{copy.process}</h2>
          <div className="workshop-stages">
            {copy.stages.map(([title, detail], index) => (
              <section key={title} className="work-card">
                <Card variant="work">
                  <div className="work-card-art">
                    <img
                      src={`/workshop/${['explore', 'plan', 'build'][index]}.webp`}
                      alt=""
                      loading="lazy"
                      width="540"
                      height="500"
                    />
                  </div>
                  <CardHeader>
                    <h3>
                      <span>0{index + 1} / </span>
                      {title}
                    </h3>
                  </CardHeader>
                  <CardContent>
                    <p className="body-copy">{detail}</p>
                  </CardContent>
                </Card>
              </section>
            ))}
          </div>
        </div>
      </section>
      <section className="work-section workshop-plans">
        <div className="section-shell">
          <div data-page-reveal>
            <p className="eyebrow">{copy.examplePlan}</p>
            <h2>{copy.takeaway}</h2>
            <p className="body-copy">{copy.sampleIntro}</p>
          </div>
          <Tabs.Root defaultValue={0}>
            <Tabs.List
              className="workshop-plan-picker"
              data-page-reveal
              aria-label={copy.examplePlan}
            >
              {copy.plans.map((item, index) => (
                <Tabs.Tab key={item.label} value={index}>
                  {item.label}
                </Tabs.Tab>
              ))}
            </Tabs.List>
            <div className="workshop-plan-panels" data-page-reveal>
              {copy.plans.map((plan, index) => (
                <Tabs.Panel
                  key={plan.label}
                  value={index}
                  keepMounted
                  className="workshop-split"
                >
                  <div>
                    <h3>{copy.firstStep}</h3>
                    <p className="body-copy">{plan.goal}</p>
                  </div>
                  <div>
                    <h3>{copy.check}</h3>
                    <p className="body-copy">{plan.test}</p>
                  </div>
                  <div>
                    <h3>{copy.outcome}</h3>
                    <p className="body-copy">{plan.result}</p>
                  </div>
                  <div className="workshop-sample">
                    <div className="work-card-art">
                      <img
                        src={`/workshop/${plan.image}.webp`}
                        alt=""
                        loading="lazy"
                        width="960"
                        height="440"
                      />
                    </div>
                    <blockquote>
                      <MessageCircle aria-hidden="true" />
                      {plan.request}
                    </blockquote>
                    <ArrowDown aria-hidden="true" />
                    <h3>{plan.sample}</h3>
                    <dl>
                      {plan.fields.map(([label, value]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </Tabs.Panel>
              ))}
            </div>
          </Tabs.Root>
          <noscript>
            {copy.plans.slice(1).map((plan) => (
              <section key={plan.label}>
                <h3>{plan.label}</h3>
                <p>{plan.request}</p>
                <p>{plan.goal}</p>
                <p>{plan.test}</p>
                <h4>{copy.outcome}</h4>
                <p>{plan.result}</p>
              </section>
            ))}
          </noscript>
        </div>
      </section>
      <section className="work-section workshop-services section-pattern section-pattern--diamonds">
        <div className="section-shell workshop-split">
          <h2 data-page-reveal>{copy.help}</h2>
          <div data-page-reveal>
            <p className="body-copy">{copy.helpBody}</p>
            <p className="body-copy">{copy.background}</p>
            <p className="body-copy">{copy.developerExample}</p>
            <div className="action-row">
              <Link className="text-link work-action" to="/" hash="work">
                {copy.work} <ActionIcon icon={ArrowRight} />
              </Link>
              <Link className="text-link work-action" to="/" hash="services">
                {copy.services} <ActionIcon icon={ArrowRight} />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="work-section workshop-faq">
        <div className="section-shell">
          <h2 data-page-reveal>{copy.faqTitle}</h2>
          <div className="faq-list">
            {copy.questions.map(([question, answer, chatLabel]) => (
              <FaqItem
                key={question}
                question={question}
                answer={
                  <>
                    {answer}
                    {chatLabel && (
                      <span className="mt-3 block">
                        <Link
                          className="text-link"
                          to={workshopChatPaths[locale]}
                          search={{ service: workshopSlug }}
                        >
                          {chatLabel} <ActionIcon icon={MessageSquare} />
                        </Link>
                      </span>
                    )}
                  </>
                }
              />
            ))}
          </div>
        </div>
      </section>
      <ConversationSection
        eyebrow={copy.footerLead}
        heading={copy.footerHeading}
        highlight={copy.footerHighlight}
        description={copy.footerBody}
      >
        <Link
          className={buttonVariants({ variant: 'text', size: 'lg' })}
          to={workshopChatPaths[locale]}
          search={{ service: workshopSlug }}
        >
          {copy.footerAction} <ActionIcon icon={MessageSquare} />
        </Link>
      </ConversationSection>
    </article>
  )
}
