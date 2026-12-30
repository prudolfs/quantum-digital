import { useLatvian } from '@/lib/use-latvian'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useHydrated, useRouterState } from '@tanstack/react-router'
import { Check, X } from 'lucide-react'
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
  const hydrated = useHydrated()
  if (!analyticsConfigured) return null
  return (
    <button
      type="button"
      disabled={!hydrated}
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

// DevTools can clear storage without dispatching a storage event in this tab.
function subscribePreferences(refresh: () => void) {
  const unsubscribe = subscribeAnalyticsConsent(refresh)
  window.addEventListener('focus', refresh)
  return () => {
    window.removeEventListener('focus', refresh)
    unsubscribe()
  }
}

export function SiteAnalytics() {
  useEffect(() => listenForAppCrashes(), [])
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const lv = pathname.startsWith('/lv/')
  const consent = useSyncExternalStore(
    subscribePreferences,
    getAnalyticsConsent,
    () => null,
  )
  const previous = useRef<string | undefined>(undefined)
  const [preferencesOpen, setPreferencesOpen] = useState(false)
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
  const hasChoice = consent !== 'unknown'
  if (!preferencesOpen && hasChoice) return null
  return (
    <section
      ref={panel}
      tabIndex={-1}
      role="dialog"
      aria-labelledby="analytics-consent-title"
      onKeyDown={(event) => {
        if (hasChoice && event.key === 'Escape') close()
      }}
      className={`analytics-consent${pathname === '/chat' || pathname === '/lv/chat' ? ' analytics-consent--chat' : ''}`}
    >
      <div className="analytics-consent-header">
        <h2 id="analytics-consent-title">
          {lv ? 'Analītikas sīkdatnes' : 'Analytics cookies'}
        </h2>
        {hasChoice && (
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
        )}
      </div>
      <p>
        {lv
          ? 'Atļaut sīkdatnes vietnes lietojuma analīzei un kļūdu ziņošanai. Tas ietver datus par apmeklētāju atrašanās vietu, apmeklējuma avotu un pieprasījuma iesniegšanas soļiem.'
          : 'Allow cookies for website analytics and error reporting, including visitor locations, referral sources, and inquiry steps.'}{' '}
        <Link to="/privacy">
          {lv ? 'Privātuma politika (angliski)' : 'Privacy details'}
        </Link>
      </p>
      {!analyticsAllowed() ? (
        <p>
          {lv
            ? 'Jūsu izvēle tiks saglabāta, bet analītika šajā pārlūkā vai vidē pašlaik ir bloķēta.'
            : 'You can save your preference. Analytics stay off while browser settings or this preview environment block tracking.'}
        </p>
      ) : null}
      <div className="analytics-consent-actions">
        <Button
          size="sm"
          variant="outline"
          disabled={consent === 'rejected'}
          aria-pressed={consent === 'rejected'}
          onClick={() => choose('rejected')}
        >
          {consent === 'rejected' && <Check aria-hidden="true" />}
          {lv ? 'Noraidīt analītiku' : 'Reject analytics'}
        </Button>
        <Button
          size="sm"
          disabled={consent === 'accepted'}
          aria-pressed={consent === 'accepted'}
          onClick={() => choose('accepted')}
        >
          {consent === 'accepted' && <Check aria-hidden="true" />}
          {lv ? 'Atļaut analītiku' : 'Accept analytics'}
        </Button>
      </div>
    </section>
  )
}
