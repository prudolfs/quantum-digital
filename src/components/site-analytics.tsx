import { useLatvian } from '@/lib/use-latvian'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  analyticsAllowed,
  analyticsConfigured,
  analyticsPath,
  captureAnalytics,
  listenForAppCrashes,
} from '@/lib/analytics'
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
  subscribeAnalyticsConsent,
} from '@/lib/analytics-consent'

export function AnalyticsPreferencesButton() {
  const lv = useLatvian()
  if (!analyticsConfigured) return null
  return (
    <button
      type="button"
      className="analytics-preferences-link"
      onClick={(event) =>
        window.dispatchEvent(
          new CustomEvent('qd:analytics-preferences', {
            detail: event.currentTarget,
          }),
        )
      }
    >
      {lv ? 'Sīkdatņu iestatījumi' : 'Cookie preferences'}
    </button>
  )
}

export function SiteAnalytics() {
  useEffect(() => listenForAppCrashes(), [])
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const lv = pathname.startsWith('/lv/')
  const consent = useSyncExternalStore(
    subscribeAnalyticsConsent,
    getAnalyticsConsent,
    () => null,
  )
  const previous = useRef<string | undefined>(undefined)
  const [preferencesOpen, setPreferencesOpen] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const open = (event: Event) => {
      returnFocus.current =
        event instanceof CustomEvent && event.detail instanceof HTMLElement
          ? event.detail
          : null
      setPreferencesOpen(true)
    }
    window.addEventListener('qd:analytics-preferences', open)
    return () => window.removeEventListener('qd:analytics-preferences', open)
  }, [])
  useEffect(() => {
    if (preferencesOpen) panel.current?.focus({ preventScroll: true })
  }, [preferencesOpen])
  useEffect(() => {
    if (consent !== 'accepted') {
      previous.current = undefined
      return
    }
    if (previous.current === pathname) return
    previous.current = pathname
    captureAnalytics('$pageview')
  }, [pathname, consent])
  const close = () => {
    setDismissed(true)
    setPreferencesOpen(false)
    if (returnFocus.current?.isConnected)
      returnFocus.current.focus({ preventScroll: true })
    returnFocus.current = null
  }
  const choose = (choice: 'accepted' | 'rejected') => {
    setAnalyticsConsent(choice)
    close()
  }
  if (
    !analyticsConfigured ||
    consent === null ||
    (!preferencesOpen && !analyticsPath(pathname))
  )
    return null
  const available = analyticsAllowed()
  if (!preferencesOpen && (dismissed || consent !== 'unknown' || !available))
    return null
  return (
    <section
      ref={panel}
      tabIndex={-1}
      role="dialog"
      aria-labelledby="analytics-consent-title"
      className={`analytics-consent${pathname === '/chat' || pathname === '/lv/chat' ? ' analytics-consent--chat' : ''}`}
      onKeyDown={(event) => {
        if (event.key === 'Escape') close()
      }}
    >
      <div className="analytics-consent-header">
        <h2 id="analytics-consent-title">
          {lv ? 'Analītikas sīkdatnes' : 'Analytics cookies'}
        </h2>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={
            lv ? 'Aizvērt sīkdatņu iestatījumus' : 'Close cookie preferences'
          }
          onClick={close}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
      <p>
        {lv
          ? 'Atļaut sīkdatnes vietnes lietojuma analīzei un kļūdu ziņošanai. Tas ietver datus par apmeklētāju atrašanās vietu, apmeklējuma avotu un pieprasījuma iesniegšanas soļiem.'
          : 'Allow cookies for website analytics and error reporting, including visitor locations, referral sources, and inquiry steps.'}{' '}
        <Link to="/privacy">
          {lv ? 'Privātuma politika (angliski)' : 'Privacy details'}
        </Link>
      </p>
      {!available ? (
        <p>
          {lv
            ? 'Jūsu pārlūka privātuma iestatījumi neļauj vākt analītikas datus.'
            : 'Your browser privacy settings currently disable analytics.'}
        </p>
      ) : null}
      <div className="analytics-consent-actions">
        <Button size="sm" variant="outline" onClick={() => choose('rejected')}>
          {lv ? 'Noraidīt analītiku' : 'Reject analytics'}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!available}
          onClick={() => choose('accepted')}
        >
          {lv ? 'Atļaut analītiku' : 'Accept analytics'}
        </Button>
      </div>
    </section>
  )
}
