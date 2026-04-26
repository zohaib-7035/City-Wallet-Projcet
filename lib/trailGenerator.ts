import { GoogleGenerativeAI } from "@google/generative-ai"
import type { ContextState, Merchant, OfferTone } from "./types"

export interface TrailStop {
  merchant_id: string
  merchant_name: string
  merchant_emoji: string
  category: Merchant["category"]
  distance_meters: number
  lat: number
  lon: number
  step_offset_minutes: number
  walk_minutes: number
  micro_offer_title: string
  micro_offer_text: string
  discount_percent: number
  tone: OfferTone
}

export interface CityTrail {
  trail_id: string
  total_minutes: number
  stops: TrailStop[]
  narrative: string
  total_savings_eur: number
  generated_at: number
}

const MODEL_NAME = "gemini-1.5-flash"
let trailBackoffUntil = 0

const SYSTEM_INSTRUCTION = `You are City-Wallet AI building a 15-minute walking journey through Stuttgart.
The journey must connect 3 merchants in DIFFERENT categories so the user has variety.
Each stop has its own micro-offer that fits the moment.
Return ONLY valid JSON.`

function pickStops(
  merchants: Merchant[],
  count: number
): Merchant[] {
  // Prefer quiet → normal merchants from different categories, sorted by distance
  const ranked = [...merchants]
    .filter((m) => m.demand.status !== "busy")
    .sort((a, b) => {
      // Prioritize quiet, then nearer
      const score = (m: Merchant) =>
        m.distance_meters - (m.demand.status === "quiet" ? 200 : 0)
      return score(a) - score(b)
    })

  const out: Merchant[] = []
  const seen = new Set<string>()
  for (const m of ranked) {
    if (out.length >= count) break
    if (seen.has(m.category)) continue
    out.push(m)
    seen.add(m.category)
  }
  // If categories ran out, fill with remaining
  for (const m of ranked) {
    if (out.length >= count) break
    if (out.find((x) => x.id === m.id)) continue
    out.push(m)
  }
  return out
}

function fallbackTrail(
  context: ContextState,
  merchants: Merchant[]
): CityTrail {
  const picked = pickStops(merchants, 3)
  const trailId =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `trail_${Date.now()}`

  const { is_cold, is_raining } = context.weather
  const { period } = context.time

  const stops: TrailStop[] = picked.map((m, i) => {
    const offset = i === 0 ? 0 : i === 1 ? 6 : 12
    const walk = i === 0 ? 1 : 4
    const discount = Math.max(
      10,
      Math.round(m.rules.max_discount_percent * 0.7)
    )

    let title = `Stop ${i + 1}: ${m.name}`
    let text = `${m.emoji} ${m.rules.target_product} — ${m.distance_meters}m away.`

    if (i === 0) {
      title = is_cold
        ? `Warm up at ${m.name}`
        : is_raining
          ? `Duck inside ${m.name}`
          : period === "lunch"
            ? `Quick bite at ${m.name}`
            : `Start at ${m.name}`
      text = `${m.rules.target_product}, ${m.distance_meters}m. The next 5 minutes belong to you.`
    } else if (i === 1) {
      title = `Then drift to ${m.name}`
      text = `${m.rules.target_product}. ${walk} min stroll, perfectly on the way.`
    } else {
      title = `Finish at ${m.name}`
      text = `${m.rules.target_product} for the road. ${walk} min from stop 2.`
    }

    return {
      merchant_id: m.id,
      merchant_name: m.name,
      merchant_emoji: m.emoji,
      category: m.category,
      distance_meters: m.distance_meters,
      lat: m.lat,
      lon: m.lon,
      step_offset_minutes: offset,
      walk_minutes: walk,
      micro_offer_title: title,
      micro_offer_text: text,
      discount_percent: discount,
      tone: m.rules.tone,
    }
  })

  const totalMinutes = stops.length
    ? stops[stops.length - 1].step_offset_minutes + 5
    : 0
  const totalSavings = stops.reduce(
    (sum, s) => sum + (s.discount_percent / 100) * 5,
    0
  )

  const narrative = is_raining
    ? "Three stops, dry passages between each. The rain barely notices."
    : is_cold
      ? "A 15-minute warm-loop through old town — three quiet places, one good walk."
      : period === "lunch"
        ? "Lunch shaped around what's quiet right now: bite, browse, takeaway."
        : "A 15-minute stroll calibrated to today's quietest spots."

  return {
    trail_id: trailId,
    total_minutes: totalMinutes,
    stops,
    narrative,
    total_savings_eur: Math.round(totalSavings * 100) / 100,
    generated_at: Date.now(),
  }
}

interface RawTrail {
  narrative?: string
  stops?: Array<{
    merchant_id?: string
    micro_offer_title?: string
    micro_offer_text?: string
    discount_percent?: number
    walk_minutes?: number
  }>
}

function buildPrompt(context: ContextState, picks: Merchant[]): string {
  const merchantBlock = picks
    .map(
      (m, i) => `Stop ${i + 1}:
  - id: ${m.id}
  - name: ${m.name} (${m.category})
  - distance: ${m.distance_meters}m
  - max_discount: ${m.rules.max_discount_percent}
  - target_product: ${m.rules.target_product}
  - goal: ${m.rules.goal}
  - tone: ${m.rules.tone}`
    )
    .join("\n")

  return `Build a 15-minute walking journey for the user RIGHT NOW.

WEATHER: ${context.weather.temp_celsius}°C, ${context.weather.description}, raining=${context.weather.is_raining}, cold=${context.weather.is_cold}
TIME: ${context.time.formatted} (${context.time.period})

THREE MERCHANTS TO CONNECT (do not change their order):
${merchantBlock}

Return EXACTLY this JSON:
{
  "narrative": "1 short sentence framing the whole 15-min loop, sounds human, references weather or time",
  "stops": [
    { "merchant_id": "id_of_stop_1", "micro_offer_title": "max 7 words", "micro_offer_text": "1 short sentence", "discount_percent": <int 10-max>, "walk_minutes": <int 1-6> },
    { "merchant_id": "id_of_stop_2", "micro_offer_title": "...", "micro_offer_text": "...", "discount_percent": ..., "walk_minutes": ... },
    { "merchant_id": "id_of_stop_3", "micro_offer_title": "...", "micro_offer_text": "...", "discount_percent": ..., "walk_minutes": ... }
  ]
}`
}

export async function generateTrail(
  context: ContextState,
  merchants: Merchant[]
): Promise<CityTrail> {
  const apiKey = process.env.GEMINI_API_KEY
  const picks = pickStops(merchants, 3)

  if (picks.length < 2) {
    return fallbackTrail(context, merchants)
  }

  if (!apiKey || Date.now() < trailBackoffUntil) {
    return fallbackTrail(context, merchants)
  }

  try {
    const ai = new GoogleGenerativeAI(apiKey)
    const model = ai.getGenerativeModel({
      model: MODEL_NAME,
      systemInstruction: SYSTEM_INSTRUCTION,
      generationConfig: {
        temperature: 0.8,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 768,
        responseMimeType: "application/json",
      },
    })

    const result = await model.generateContent(buildPrompt(context, picks))
    const text = result.response.text()
    const raw = JSON.parse(text) as RawTrail

    const stops: TrailStop[] = picks.map((m, i) => {
      const r = raw.stops?.[i]
      const walk = Math.max(1, Math.min(6, Math.round(Number(r?.walk_minutes ?? 4))))
      const offset = i === 0 ? 0 : i === 1 ? 1 + walk : 1 + walk + 5 + walk
      const discount = Math.max(
        10,
        Math.min(
          m.rules.max_discount_percent,
          Math.round(Number(r?.discount_percent ?? m.rules.max_discount_percent * 0.7))
        )
      )
      return {
        merchant_id: m.id,
        merchant_name: m.name,
        merchant_emoji: m.emoji,
        category: m.category,
        distance_meters: m.distance_meters,
        lat: m.lat,
        lon: m.lon,
        step_offset_minutes: offset,
        walk_minutes: walk,
        micro_offer_title: (r?.micro_offer_title ?? `Stop at ${m.name}`).trim(),
        micro_offer_text: (
          r?.micro_offer_text ?? `${m.rules.target_product}, ${m.distance_meters}m away.`
        ).trim(),
        discount_percent: discount,
        tone: m.rules.tone,
      }
    })

    const totalMinutes = stops.length
      ? stops[stops.length - 1].step_offset_minutes + 5
      : 0
    const totalSavings =
      Math.round(
        stops.reduce((sum, s) => sum + (s.discount_percent / 100) * 5, 0) * 100
      ) / 100

    const trailId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `trail_${Date.now()}`

    return {
      trail_id: trailId,
      total_minutes: totalMinutes,
      stops,
      narrative: (raw.narrative ?? "A 15-min loop through the quietest spots near you.").trim(),
      total_savings_eur: totalSavings,
      generated_at: Date.now(),
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : String(err)
    if (msg.includes("quota") || msg.includes("429")) {
      trailBackoffUntil = Date.now() + 60_000
    }
    return fallbackTrail(context, merchants)
  }
}
