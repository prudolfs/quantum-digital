import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { CalendarDays, LoaderCircle } from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'
import { Button } from '@/components/ui/button'
import { captureAnalytics } from '@/lib/analytics'
import { workshopCopy, type WorkshopLocale } from '../../shared/workshop'

export type WorkshopCheckout = { enabled: boolean; amount: number }

export function WorkshopCheckoutForm({
  checkout,
  locale,
  compact = false,
}: {
  checkout: WorkshopCheckout
  locale: WorkshopLocale
  compact?: boolean
}) {
  const copy = workshopCopy[locale]
  const submitting = useRef(false)
  const [pending, setPending] = useState(false)
  useEffect(() => {
    // Stripe navigation can leave this page in the browser's back/forward cache.
    const reset = () => {
      submitting.current = false
      setPending(false)
    }
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])
  const icon = pending ? LoaderCircle : CalendarDays
  const label = pending ? copy.openingCheckout : copy.buy
  return (
    <form
      data-checkout-pending={pending || undefined}
      action="/api/workshop-checkout"
      method="post"
      onSubmit={(event) => {
        if (submitting.current || !checkout.enabled) {
          event.preventDefault()
          return
        }
        submitting.current = true
        captureAnalytics('workshop_checkout_attempted')
        // Commit the feedback before the native form starts navigation.
        flushSync(() => setPending(true))
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="shownPrice" value={checkout.amount} />
      {compact ? (
        <button
          className="chat-header-action"
          type="submit"
          disabled={!checkout.enabled || pending}
          aria-busy={pending}
          title={checkout.enabled ? undefined : copy.unavailable}
        >
          <span>{label}</span>
          <ActionIcon icon={icon} />
        </button>
      ) : (
        <Button
          type="submit"
          variant="text"
          size="lg"
          disabled={!checkout.enabled || pending}
          aria-busy={pending}
        >
          {label} <ActionIcon icon={icon} />
        </Button>
      )}
    </form>
  )
}
