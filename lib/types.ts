export interface WeatherData {
  temp_celsius: number
  feels_like: number
  description: string
  main: string
  humidity: number
  is_cold: boolean
  is_raining: boolean
  icon_code: string
}

export interface TimeData {
  hour: number
  day: string
  period: "morning" | "lunch" | "afternoon" | "evening" | "night"
  formatted: string
  is_weekend: boolean
}

export type MerchantCategory =
  | "cafe"
  | "restaurant"
  | "bakery"
  | "bookshop"
  | "pharmacy"
  | "retail"

export type MerchantStatus = "quiet" | "normal" | "busy"

export type OfferTone = "warm" | "cozy" | "fresh" | "energetic"

export type TokenStatus = "active" | "redeemed" | "expired"

export interface MerchantRules {
  max_discount_percent: number
  goal: string
  target_product: string
  valid_hours: string
  tone: OfferTone
}

export interface MerchantDemand {
  demand_gap_score: number
  current_tx_volume: number
  normal_tx_volume: number
  status: MerchantStatus
  active_goals: string[]
}

export interface Merchant {
  id: string
  name: string
  category: MerchantCategory
  emoji: string
  address: string
  lat: number
  lon: number
  distance_meters: number
  demand: MerchantDemand
  rules: MerchantRules
}

export type UserBehavior =
  | "browsing"
  | "commuting"
  | "shopping"
  | "looking_for_food"

/** Short city event row (Eventbrite or mock) — drives demand + Gemini prompt. */
export interface CityEventBrief {
  title: string
  start_local: string
  url: string
}

/**
 * Privacy-first payload sent from device → /api/generate-offer (no raw lat/lon).
 * Full GPS stays on the client; server merges merchant by id from config + DB rules.
 */
export interface OfferIntentPayload {
  context_tags: string[]
  weather: WeatherData
  time: TimeData
  user_behavior: UserBehavior
  nearby_events: { title: string; start_local?: string }[]
  composite_state: string
  /** Client-side Payone density simulation for this merchant (no coordinates). */
  merchant_demand?: MerchantDemand
}

export interface ContextState {
  weather: WeatherData
  time: TimeData
  user_behavior: UserBehavior
  nearest_quiet_merchant: Merchant | null
  composite_state: string
  triggered: boolean
  context_hash: string
  /** All merchants with simulated Payone demand — for map + judges. */
  merchants_nearby?: Merchant[]
  nearby_events?: CityEventBrief[]
  /** True when calendar signal adjusted demand (see contextSensor). */
  event_signal_active?: boolean
}

export interface GeneratedOffer {
  offer_id: string
  offer_title: string
  offer_text: string
  discount_percent: number
  expiry_minutes: number
  tone: OfferTone
  urgency_text: string
  merchant_name: string
  merchant_id: string
  merchant_emoji: string
  distance_meters: number
  category: MerchantCategory
  reasoning: string
  generated_at: number
}

export interface RedemptionToken {
  token_id: string
  offer_id: string
  merchant_name: string
  merchant_id: string
  discount_percent: number
  offer_title: string
  created_at: number
  expires_at: number
  status: TokenStatus
}

export interface ValidationResult {
  valid: boolean
  reason?: string
  token?: RedemptionToken
}

export type DemoScenario =
  | "cold_rain_cafe"
  | "sunny_bakery"
  | "cold_pharmacy"
