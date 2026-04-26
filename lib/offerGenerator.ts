import { GoogleGenerativeAI } from "@google/generative-ai"
import type {
  ContextState,
  GeneratedOffer,
  Merchant,
  OfferTone,
} from "./types"
import { getSupabase, SUPABASE_ENABLED } from "./supabase"

// Use gemini-1.5-flash — higher free-tier quota than 2.0-flash
const MODEL_NAME = "gemini-1.5-flash"
let aiBackoffUntil = 0

const SYSTEM_INSTRUCTION = `You are City-Wallet AI — a hyper-local marketing intelligence engine for Stuttgart merchants.
Generate offers that feel like they were made for this exact person at this exact second.
Never be generic. Always reference the weather, time, or mood.
Return ONLY valid JSON, no markdown, no explanation.`

interface RawOffer {
  offer_title?: string
  offer_text?: string
  discount_percent?: number
  expiry_minutes?: number
  tone?: OfferTone
  urgency_text?: string
  reasoning?: string
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n))
}

/** Rich context-aware fallback — reads as intentional, not broken. */
function fallbackOffer(
  context: ContextState,
  merchant: Merchant
): GeneratedOffer {
  const discount = clamp(
    Math.round(
      merchant.rules.max_discount_percent * merchant.demand.demand_gap_score
    ),
    10,
    merchant.rules.max_discount_percent
  )

  const { is_cold, is_raining, description } = context.weather
  const { period, day } = context.time

  // Context-aware title picks
  let offer_title = "A moment made for you"
  let offer_text = `${merchant.name} is quiet right now — the perfect time to stop by.`
  let urgency_text = `${merchant.rules.valid_hours} only`
  let tone: OfferTone = merchant.rules.tone

  if (is_raining) {
    offer_title = "Escape the rain ☔"
    offer_text = `It's ${description} out there. ${merchant.name} is ${merchant.distance_meters}m away — warm, quiet, and ready for you.`
    tone = "cozy"
    urgency_text = "While the rain lasts"
  } else if (is_cold) {
    offer_title = "Cold outside? Warm inside."
    offer_text = `${Math.round(context.weather.feels_like)}°C out there. ${merchant.name} has ${merchant.rules.target_product} waiting ${merchant.distance_meters}m away.`
    tone = "cozy"
    urgency_text = "Next 20 minutes"
  } else if (period === "lunch") {
    offer_title = `${day} lunch sorted`
    offer_text = `Lunchtime and ${merchant.name} is unusually quiet — ${merchant.distance_meters}m away. Perfect moment for ${merchant.rules.target_product}.`
    tone = "warm"
    urgency_text = "Lunch window only"
  } else if (period === "morning") {
    offer_title = "Start the morning right"
    offer_text = `${merchant.name} is quiet this morning — grab ${merchant.rules.target_product} at ${merchant.distance_meters}m before the rush.`
    tone = "fresh"
    urgency_text = "Morning only"
  } else if (period === "afternoon") {
    offer_title = "Afternoon pause incoming"
    offer_text = `${merchant.name} is calm right now — only ${merchant.distance_meters}m away. A good moment for ${merchant.rules.target_product}.`
    tone = "fresh"
    urgency_text = "This afternoon only"
  } else if (period === "evening") {
    offer_title = "Wind down nearby"
    offer_text = `${merchant.name} is quiet this evening — ${merchant.distance_meters}m away. ${merchant.rules.target_product} is waiting.`
    tone = "warm"
    urgency_text = "Evening offer"
  }

  const reasoning = `${merchant.name} demand is ${Math.round(merchant.demand.demand_gap_score * 100)}% below its ${day} average — matched with ${is_cold ? "cold" : is_raining ? "rain" : period} conditions.`

  return {
    offer_id: crypto.randomUUID(),
    offer_title,
    offer_text,
    discount_percent: discount,
    expiry_minutes: 20,
    tone,
    urgency_text,
    merchant_name: merchant.name,
    merchant_id: merchant.id,
    merchant_emoji: merchant.emoji,
    distance_meters: merchant.distance_meters,
    category: merchant.category,
    reasoning,
    generated_at: Date.now(),
  }
}

function buildPrompt(context: ContextState, merchant: Merchant): string {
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
- distance: ${merchant.distance_meters}m away
- demand_status: ${merchant.demand.status}
- demand_gap_score: ${merchant.demand.demand_gap_score} (0=busy, 1=very quiet)

MERCHANT RULES (must respect):
- max_discount_percent: ${merchant.rules.max_discount_percent}
- goal: ${merchant.rules.goal}
- target_product: ${merchant.rules.target_product}
- valid_hours: ${merchant.rules.valid_hours}
- preferred_tone: ${merchant.rules.tone}

ACTIVE GOALS: ${merchant.demand.active_goals.join(", ")}

LOCAL EVENT CALENDAR (may shift city footfall — mention only if it sharpens the moment):
${
  (context.nearby_events ?? []).length
    ? context
        .nearby_events!.map(
          (e) => `- ${e.title}${e.start_local ? ` @ ${e.start_local}` : ""}`
        )
        .join("\n")
    : "- (no notable events in the configured window)"
}

Return EXACTLY this JSON shape (no markdown fences, no explanation):
{
  "offer_title": "string, max 7 words, emotional hook, references weather or time",
  "offer_text": "1-2 short sentences, warm and specific, sounds like a helpful friend, never salesy",
  "discount_percent": <integer between 10 and ${merchant.rules.max_discount_percent}>,
  "expiry_minutes": <integer between 15 and 35>,
  "tone": "warm" | "cozy" | "fresh" | "energetic",
  "urgency_text": "short phrase, e.g. 'Only this afternoon'",
  "reasoning": "one sentence explaining why this offer fits THIS exact moment"
}`
}

function stripFences(s: string): string {
  return s
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim()
}

async function logOffer(offer: GeneratedOffer): Promise<void> {
  if (!SUPABASE_ENABLED) return
  const supabase = getSupabase()
  if (!supabase) return
  try {
    await supabase.from("offer_logs").insert({
      offer_id: offer.offer_id,
      merchant_id: offer.merchant_id,
      offer_title: offer.offer_title,
      discount_percent: offer.discount_percent,
      tone: offer.tone,
      status: "generated",
    })
  } catch {
    // best effort, never throw on log
  }
}

export async function generateOffer(
  context: ContextState,
  merchant: Merchant
): Promise<GeneratedOffer> {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    const offer = fallbackOffer(context, merchant)
    await logOffer(offer)
    return offer
  }

  if (Date.now() < aiBackoffUntil) {
    const offer = fallbackOffer(context, merchant)
    await logOffer(offer)
    return offer
  }

  try {
    const ai = new GoogleGenerativeAI(apiKey)
    const model = ai.getGenerativeModel({
      model: MODEL_NAME,
      systemInstruction: SYSTEM_INSTRUCTION,
      generationConfig: {
        temperature: 0.85,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 512,
        responseMimeType: "application/json",
      },
    })

    const result = await model.generateContent(buildPrompt(context, merchant))
    const text = result.response.text()
    const cleaned = stripFences(text)
    const raw = JSON.parse(cleaned) as RawOffer

    const discount = clamp(
      Math.round(Number(raw.discount_percent ?? 12)),
      10,
      merchant.rules.max_discount_percent
    )
    const expiry = clamp(Math.round(Number(raw.expiry_minutes ?? 20)), 15, 35)
    const tone: OfferTone =
      (raw.tone as OfferTone) ?? merchant.rules.tone
    const offer_title = (raw.offer_title ?? "Made for this moment").trim()
    const offer_text = (
      raw.offer_text ?? `${merchant.name} has something good for you nearby.`
    ).trim()
    const urgency_text = (raw.urgency_text ?? "Next 20 minutes").trim()
    const reasoning = (
      raw.reasoning ?? "Generated from current context signals."
    ).trim()

    const offer: GeneratedOffer = {
      offer_id: crypto.randomUUID(),
      offer_title,
      offer_text,
      discount_percent: discount,
      expiry_minutes: expiry,
      tone,
      urgency_text,
      merchant_name: merchant.name,
      merchant_id: merchant.id,
      merchant_emoji: merchant.emoji,
      distance_meters: merchant.distance_meters,
      category: merchant.category,
      reasoning,
      generated_at: Date.now(),
    }

    await logOffer(offer)
    return offer
  } catch (error) {
    const msg =
      error instanceof Error ? error.message.toLowerCase() : String(error)
    const isQuotaError = msg.includes("quota") || msg.includes("429")
    if (isQuotaError) {
      aiBackoffUntil = Date.now() + 60_000
    }
    const offer = fallbackOffer(context, merchant)
    await logOffer(offer)
    return offer
  }
}
