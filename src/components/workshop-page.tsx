import { Link } from '@tanstack/react-router'
import { ArrowRight, CalendarDays, MessageSquare } from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'
import { Button } from '@/components/ui/button'
import {
  workshopChatPaths,
  workshopCopy,
  workshopPaths,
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
  checkout: { enabled: boolean; amount: number }
}) {
  const copy = workshopCopy[locale]
  return (
    <article className="work-story workshop-page">
      <header className="work-hero">
        <div className="section-shell work-hero-grid">
          <div>
            <p className="eyebrow">{copy.lead}</p>
            <h1>{copy.title}</h1>
            <p className="body-copy work-hero-description">
              {copy.description}
            </p>
            <p className="body-copy workshop-experience">{copy.experience}</p>
            <p className="workshop-price">
              <strong>
                {new Intl.NumberFormat(locale, {
                  style: 'currency',
                  currency: 'EUR',
                  maximumFractionDigits: 0,
                }).format(checkout.amount / 100)}
              </strong>{' '}
              {locale === 'lv' ? 'par uzņēmumu' : 'per business'}
            </p>
            <p className="body-copy">{copy.format}</p>
            <p className="chat-note">
              {checkout.amount < workshopPrice
                ? locale === 'lv'
                  ? 'Piemērota reģionālā cena.'
                  : 'Regional price applied.'
                : copy.regional}
            </p>
            <div className="work-actions">
              <form action="/api/workshop-checkout" method="post">
                <input type="hidden" name="locale" value={locale} />
                <input
                  type="hidden"
                  name="shownPrice"
                  value={checkout.amount}
                />
                <Button
                  type="submit"
                  variant="text"
                  disabled={!checkout.enabled}
                >
                  {copy.buy} <ActionIcon icon={CalendarDays} />
                </Button>
              </form>
              <Link
                className="text-link work-action"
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
          <figure className="workshop-hero-art" aria-hidden="true">
            <img
              src="/hero/q-symbol.svg"
              alt=""
              width="162"
              height="162"
              className="workshop-q"
            />
            <img
              src="/workshop/build.webp"
              alt=""
              width="540"
              height="500"
              fetchPriority="high"
            />
          </figure>
        </div>
      </header>
      <section
        className="section-shell work-section"
        aria-labelledby="workshop-topics"
      >
        <h2 id="workshop-topics">{copy.examples}</h2>
        <div className="workshop-topics">
          {copy.topics.map(([title, detail]) => (
            <section key={title}>
              <h3>{title}</h3>
              <p className="body-copy">{detail}</p>
            </section>
          ))}
        </div>
      </section>
      <section className="work-workflow work-section">
        <div className="section-shell workshop-stages">
          {copy.stages.map(([title, detail], index) => (
            <section key={title}>
              <img
                src={`/workshop/${['explore', 'plan', 'build'][index]}.webp`}
                alt=""
                loading="lazy"
                width="540"
                height="500"
              />
              <h3>{title}</h3>
              <p className="body-copy">{detail}</p>
            </section>
          ))}
        </div>
      </section>
      <section className="section-shell work-section">
        <div className="faq-list workshop-sample">
          <details>
            <summary>{copy.takeaway}</summary>
            <h3>{copy.sample}</h3>
            <p className="body-copy">{copy.sampleGoal}</p>
            <p className="body-copy">{copy.sampleTest}</p>
          </details>
        </div>
        <h2>{copy.help}</h2>
        <p className="body-copy">{copy.helpBody}</p>
        <Link className="text-link work-action" to="/" hash="services">
          {copy.services} <ActionIcon icon={ArrowRight} />
        </Link>
      </section>
    </article>
  )
}

export function WorkshopStatus({
  locale,
  status,
}: {
  locale: WorkshopLocale
  status: 'pending' | 'paid' | 'unavailable'
}) {
  const copy = workshopCopy[locale]
  return (
    <section className="detail-panel">
      <h1 className="display-title">{copy.paid}</h1>
      <p className="body-copy">
        {status === 'paid'
          ? copy.received
          : status === 'pending'
            ? copy.pending
            : copy.unavailable}
      </p>
      <Link className="text-link" to={workshopPaths[locale]}>
        {copy.title} <ActionIcon icon={ArrowRight} />
      </Link>
    </section>
  )
}
