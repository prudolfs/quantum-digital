import { env } from 'cloudflare:workers'
import region from '../../shared/workshop-regional-countries.json'
import { workshopPrice, workshopRegionalPrice } from '../../shared/workshop'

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
