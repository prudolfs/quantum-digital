export type AnalyticsConsent = 'unknown' | 'accepted' | 'rejected'
export const ANALYTICS_CONSENT_KEY = 'qd-analytics-consent:v1'
let memory: AnalyticsConsent | undefined
const listeners = new Set<() => void>()

function parse(value: string | null): AnalyticsConsent {
  return value === 'accepted' || value === 'rejected' ? value : 'unknown'
}
export function getAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === 'undefined') return 'unknown'
  if (memory) return memory
  try {
    return parse(window.localStorage.getItem(ANALYTICS_CONSENT_KEY))
  } catch {
    return 'unknown'
  }
}
function storageChanged(event: StorageEvent) {
  if (event.key !== ANALYTICS_CONSENT_KEY && event.key !== null) return
  memory = undefined
  for (const listener of listeners) listener()
}
export function subscribeAnalyticsConsent(listener: () => void) {
  listeners.add(listener)
  if (typeof window !== 'undefined')
    window.addEventListener('storage', storageChanged)
  return () => {
    listeners.delete(listener)
    if (!listeners.size && typeof window !== 'undefined')
      window.removeEventListener('storage', storageChanged)
  }
}
export function setAnalyticsConsent(
  choice: Exclude<AnalyticsConsent, 'unknown'>,
) {
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, choice)
    memory = undefined
  } catch {
    memory = choice
  }
  for (const listener of listeners) listener()
}
