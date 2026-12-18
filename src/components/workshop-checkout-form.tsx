import { CalendarDays } from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'
import { Button } from '@/components/ui/button'
import { workshopCopy, type WorkshopLocale } from '../../shared/workshop'

export type WorkshopCheckout = { enabled: boolean; amount: number }

export function formatWorkshopPrice(amount: number, locale: WorkshopLocale) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: amount % 100 === 0 ? 0 : 2,
  }).format(amount / 100)
}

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
  return (
    <form action="/api/workshop-checkout" method="post">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="shownPrice" value={checkout.amount} />
      {compact ? (
        <button
          className="chat-header-action"
          type="submit"
          disabled={!checkout.enabled}
          title={checkout.enabled ? undefined : copy.unavailable}
        >
          <span>{copy.buy}</span>
          <ActionIcon icon={CalendarDays} />
        </button>
      ) : (
        <Button
          type="submit"
          variant="text"
          size="lg"
          disabled={!checkout.enabled}
        >
          {copy.buy} <ActionIcon icon={CalendarDays} />
        </Button>
      )}
    </form>
  )
}
