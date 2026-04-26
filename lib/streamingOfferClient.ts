"use client"

import { parse, ALL } from "partial-json"
import type { GeneratedOffer, OfferIntentPayload, OfferTone } from "./types"

export interface PartialOffer {
  offer_id?: string
  merchant_name?: string
  merchant_id?: string
  merchant_emoji?: string
  distance_meters?: number
  category?: GeneratedOffer["category"]
  tone?: OfferTone
  generated_at?: number
  offer_title?: string
  offer_text?: string
  discount_percent?: number
  expiry_minutes?: number
  urgency_text?: string
  reasoning?: string
}

interface StreamHooks {
  onPartial: (offer: PartialOffer) => void
  onDone: (final: GeneratedOffer) => void
  onError: (msg: string) => void
}

interface StreamArgs {
  intent: OfferIntentPayload
  merchant_id: string
  signal?: AbortSignal
}

function parseSseChunks(buffer: string): {
  events: { event: string; data: string }[]
  rest: string
} {
  const out: { event: string; data: string }[] = []
  const parts = buffer.split(/\n\n/)
  const rest = parts.pop() ?? ""
  for (const block of parts) {
    if (!block.trim()) continue
    let event = "message"
    const dataLines: string[] = []
    for (const line of block.split("\n")) {
      if (line.startsWith("event:")) event = line.slice(6).trim()
      else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim())
    }
    out.push({ event, data: dataLines.join("\n") })
  }
  return { events: out, rest }
}

export async function streamOffer(
  args: StreamArgs,
  hooks: StreamHooks
): Promise<void> {
  const res = await fetch("/api/generate-offer-stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      intent: args.intent,
      merchant_id: args.merchant_id,
    }),
    signal: args.signal,
  })

  if (!res.ok || !res.body) {
    hooks.onError(`Stream failed (${res.status})`)
    return
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let sseBuffer = ""
  let jsonBuffer = ""
  let scaffold: PartialOffer = {}
  let lastSnapshot: PartialOffer = {}

  try {
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      sseBuffer += decoder.decode(value, { stream: true })

      const { events, rest } = parseSseChunks(sseBuffer)
      sseBuffer = rest

      for (const ev of events) {
        if (ev.event === "scaffold") {
          try {
            scaffold = JSON.parse(ev.data) as PartialOffer
            lastSnapshot = { ...scaffold }
            hooks.onPartial(lastSnapshot)
          } catch {
            // ignore
          }
        } else if (ev.event === "token") {
          let token = ""
          try {
            token = JSON.parse(ev.data) as string
          } catch {
            token = ev.data
          }
          jsonBuffer += token
          try {
            const partial = parse(jsonBuffer, ALL) as PartialOffer
            lastSnapshot = { ...scaffold, ...partial }
            hooks.onPartial(lastSnapshot)
          } catch {
            // wait for more tokens
          }
        } else if (ev.event === "done") {
          // finalize
          const merged: PartialOffer = { ...scaffold, ...lastSnapshot }
          const final: GeneratedOffer = {
            offer_id: merged.offer_id ?? crypto.randomUUID(),
            offer_title: merged.offer_title ?? "Made for this moment",
            offer_text: merged.offer_text ?? "",
            discount_percent: merged.discount_percent ?? 12,
            expiry_minutes: merged.expiry_minutes ?? 20,
            tone: merged.tone ?? "cozy",
            urgency_text: merged.urgency_text ?? "Limited window",
            merchant_name: merged.merchant_name ?? "Merchant",
            merchant_id: merged.merchant_id ?? "",
            merchant_emoji: merged.merchant_emoji ?? "🛍️",
            distance_meters: merged.distance_meters ?? 0,
            category: merged.category ?? "cafe",
            reasoning: merged.reasoning ?? "Generated from current context.",
            generated_at: merged.generated_at ?? Date.now(),
          }
          hooks.onDone(final)
        }
      }
    }
  } catch (err) {
    hooks.onError(err instanceof Error ? err.message : "Stream error")
  }
}
