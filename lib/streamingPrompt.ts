import type { ContextState, Merchant } from "./types"

/** Streaming prompt — same shape as buildPrompt in offerGenerator,
 *  but tuned to encourage fast, ordered field generation. */
export function buildStreamingPrompt(
  context: ContextState,
  merchant: Merchant
): string {
  return `Generate ONE locally relevant offer right now.

WEATHER:
- temp: ${context.weather.temp_celsius}°C (feels like ${context.weather.feels_like}°C)
- description: ${context.weather.description}
- is_cold: ${context.weather.is_cold}
- is_raining: ${context.weather.is_raining}

TIME:
- now: ${context.time.formatted}
- period: ${context.time.period}
- day: ${context.time.day}

USER BEHAVIOR: ${context.user_behavior.replace(/_/g, " ")}

MERCHANT:
- name: ${merchant.name}
- category: ${merchant.category}
- distance: ${merchant.distance_meters}m
- demand_status: ${merchant.demand.status}
- demand_gap_score: ${merchant.demand.demand_gap_score}

MERCHANT RULES (must respect):
- max_discount_percent: ${merchant.rules.max_discount_percent}
- goal: ${merchant.rules.goal}
- target_product: ${merchant.rules.target_product}
- valid_hours: ${merchant.rules.valid_hours}
- preferred_tone: ${merchant.rules.tone}

Return EXACTLY this JSON shape (no markdown fences, no explanation):
{
  "offer_title": "string, max 7 words, emotional hook, references weather or time",
  "offer_text": "1-2 short sentences, warm and specific, sounds like a helpful friend",
  "discount_percent": <integer between 10 and ${merchant.rules.max_discount_percent}>,
  "expiry_minutes": <integer between 15 and 35>,
  "tone": "warm" | "cozy" | "fresh" | "energetic",
  "urgency_text": "short phrase, e.g. 'Only this afternoon'",
  "reasoning": "one sentence explaining why this offer fits THIS exact moment"
}`
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n))
}

/** Deterministic fallback emitted as small chunks so the UI still streams. */
export function fallbackStreamingChunks(
  context: ContextState,
  merchant: Merchant
): string[] {
  const discount = clamp(
    Math.round(
      merchant.rules.max_discount_percent * merchant.demand.demand_gap_score
    ),
    10,
    merchant.rules.max_discount_percent
  )
  const { is_cold, is_raining, description } = context.weather
  const { period, day } = context.time

  let title = "A moment made for you"
  let text = `${merchant.name} is quiet right now — the perfect time to stop by.`
  let urgency = `${merchant.rules.valid_hours} only`

  if (is_raining) {
    title = "Escape the rain ☔"
    text = `It's ${description} out there. ${merchant.name} is ${merchant.distance_meters}m away — warm, quiet, and ready for you.`
    urgency = "While the rain lasts"
  } else if (is_cold) {
    title = "Cold outside? Warm inside."
    text = `${Math.round(context.weather.feels_like)}°C out there. ${merchant.name} has ${merchant.rules.target_product} ${merchant.distance_meters}m away.`
    urgency = "Next 20 minutes"
  } else if (period === "lunch") {
    title = `${day} lunch sorted`
    text = `Lunchtime and ${merchant.name} is unusually quiet — ${merchant.distance_meters}m. Perfect moment for ${merchant.rules.target_product}.`
    urgency = "Lunch window only"
  }

  const reasoning = `${merchant.name} demand is ${Math.round(
    merchant.demand.demand_gap_score * 100
  )}% below its ${day} average — matched with ${
    is_cold ? "cold" : is_raining ? "rain" : period
  } conditions.`

  const json = JSON.stringify({
    offer_title: title,
    offer_text: text,
    discount_percent: discount,
    expiry_minutes: 20,
    tone: merchant.rules.tone,
    urgency_text: urgency,
    reasoning,
  })

  // Split into ~12-char chunks so the client gets a streamy feel
  const out: string[] = []
  let i = 0
  while (i < json.length) {
    out.push(json.slice(i, i + 12))
    i += 12
  }
  return out
}
