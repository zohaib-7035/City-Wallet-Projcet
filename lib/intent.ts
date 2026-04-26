import type { ContextState, OfferIntentPayload, Merchant } from "./types"

export function buildOfferIntent(ctx: ContextState): OfferIntentPayload {
  let tags: string[] = []
  try {
    const h = JSON.parse(ctx.context_hash) as { context_tags?: string[] }
    tags = h.context_tags ?? []
  } catch {
    tags = []
  }
  return {
    context_tags: tags,
    weather: ctx.weather,
    time: ctx.time,
    user_behavior: ctx.user_behavior,
    nearby_events: (ctx.nearby_events ?? []).map((e) => ({
      title: e.title,
      start_local: e.start_local,
    })),
    composite_state: ctx.composite_state,
    merchant_demand: ctx.nearest_quiet_merchant?.demand,
  }
}

/** Rebuild server-side ContextState for Gemini from intent + resolved merchant. */
export function contextStateFromIntent(
  intent: OfferIntentPayload,
  targetMerchant: Merchant
): ContextState {
  const merchant: Merchant =
    intent.merchant_demand != null
      ? { ...targetMerchant, demand: intent.merchant_demand }
      : targetMerchant

  return {
    weather: intent.weather,
    time: intent.time,
    user_behavior: intent.user_behavior,
    nearest_quiet_merchant: merchant,
    composite_state: intent.composite_state,
    triggered: true,
    context_hash: JSON.stringify({
      context_tags: intent.context_tags,
      user_id: "ANON_INTENT",
      city_zone: "STG_OLDTOWN",
    }),
    nearby_events: intent.nearby_events.map((e) => ({
      title: e.title,
      start_local: e.start_local ?? "",
      url: "",
    })),
  }
}
