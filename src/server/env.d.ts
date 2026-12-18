declare module 'cloudflare:workers' {
  export function waitUntil(promise: Promise<unknown>): void
  export const env: {
    STRIPE_SECRET_KEY?: string
    STRIPE_WORKSHOP_PRICE_ID?: string
    STRIPE_WORKSHOP_REGIONAL_PRICE_ID?: string
    INTAKE_BRIDGE_SECRET?: string
    AI_GATEWAY_API_KEY?: string
    TURNSTILE_SECRET_KEY?: string
    AI_MODEL?: string
    AI_CHAT_ENABLED?: string
    MCP_PILOT_ENABLED?: string
    MCP_PUBLIC_ENABLED?: string
    MCP_WEB_ENABLED?: string
    MCP_BOOKING_ENABLED?: string
    CAL_API_KEY?: string
    CAL_WORKSHOP_API_KEY?: string
    CAL_WORKSHOP_EVENT_TYPE_ID?: string
    CAL_EVENT_TYPE_ID?: string
    CAL_EVENT_TYPE_ID_15?: string
    CAL_EVENT_TYPE_ID_60?: string
  }
}
