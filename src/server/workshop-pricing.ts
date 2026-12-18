import { env } from 'cloudflare:workers'
import region from '../../shared/workshop-regional-countries.json'
import {
  formatWorkshopPrice,
  workshopPrice,
  workshopRegionalPrice,
  type WorkshopLocale,
} from '../../shared/workshop'

type WorkshopPricing = {
  STRIPE_WORKSHOP_PRICE_ID?: string
  STRIPE_WORKSHOP_REGIONAL_PRICE_ID?: string
}

export function resolveWorkshopOffer(
  request: Request & { cf?: { country?: unknown } },
  config: WorkshopPricing = env,
) {
  const fullPrice = {
    amount: workshopPrice,
    priceId: config.STRIPE_WORKSHOP_PRICE_ID,
  }
  const country = request.cf?.country
  const regionalPriceId = config.STRIPE_WORKSHOP_REGIONAL_PRICE_ID
  if (
    typeof country !== 'string' ||
    !/^[A-Z]{2}$/.test(country) ||
    ['XX', 'T1'].includes(country) ||
    !regionalPriceId ||
    !/^price_\w+$/.test(regionalPriceId) ||
    regionalPriceId === fullPrice.priceId
  )
    return fullPrice

  return country === region.referenceCountry ||
    region.countries.includes(country)
    ? { amount: workshopRegionalPrice, priceId: regionalPriceId }
    : fullPrice
}

export function workshopPriceForChat(
  request: Parameters<typeof resolveWorkshopOffer>[0],
  locale: WorkshopLocale,
  config: WorkshopPricing = env,
) {
  const { amount } = resolveWorkshopOffer(request, config)
  const price = formatWorkshopPrice(amount, locale)
  const quote = `When asked what AI Guidance costs, quote ${price} per business as the current price for this visitor, including one colleague. Use this price over any price quoted earlier in the conversation.`
  if (amount === workshopPrice) return quote

  const standardPrice = formatWorkshopPrice(workshopPrice, locale)
  const discount = Math.round((1 - amount / workshopPrice) * 100)
  return `${quote} Explain that the ${discount}% regional discount is already included. Mention the standard price of ${standardPrice} only for comparison.`
}
