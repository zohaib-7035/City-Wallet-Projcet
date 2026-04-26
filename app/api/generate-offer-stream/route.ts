import { GoogleGenerativeAI } from "@google/generative-ai"
import { contextStateFromIntent } from "@/lib/intent"
import { getMerchantWithRuleOverrides } from "@/lib/merchantRules"
import { buildStreamingPrompt, fallbackStreamingChunks } from "@/lib/streamingPrompt"
import type { OfferIntentPayload } from "@/lib/types"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MODEL_NAME = "gemini-1.5-flash"
const SYSTEM_INSTRUCTION = `You are City-Wallet AI — a hyper-local marketing intelligence engine for Stuttgart merchants.
Generate one offer that feels custom-made for this exact moment.
Return ONLY valid JSON, no markdown fences, no explanation.`

interface Body {
  intent?: OfferIntentPayload
  merchant_id?: string
}

function sseEncode(event: string, data: unknown): Uint8Array {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
  return new TextEncoder().encode(payload)
}

export async function POST(request: Request) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
    })
  }

  if (!body.intent || !body.merchant_id) {
    return new Response(
      JSON.stringify({ error: "intent + merchant_id required" }),
      { status: 400 }
    )
  }

  const merchant = await getMerchantWithRuleOverrides(body.merchant_id)
  if (!merchant) {
    return new Response(JSON.stringify({ error: "Unknown merchant_id" }), {
      status: 404,
    })
  }

  const ctx = contextStateFromIntent(body.intent, merchant)
  const offerId = crypto.randomUUID()
  const apiKey = process.env.GEMINI_API_KEY

  const stream = new ReadableStream({
    async start(controller) {
      // First emit the merchant scaffolding so UI can render skeleton instantly
      controller.enqueue(
        sseEncode("scaffold", {
          offer_id: offerId,
          merchant_name: merchant.name,
          merchant_id: merchant.id,
          merchant_emoji: merchant.emoji,
          distance_meters: merchant.distance_meters,
          category: merchant.category,
          tone: merchant.rules.tone,
          generated_at: Date.now(),
        })
      )

      // No API key → stream the fallback chunks deterministically
      if (!apiKey) {
        for (const chunk of fallbackStreamingChunks(ctx, merchant)) {
          await new Promise((r) => setTimeout(r, 90))
          controller.enqueue(sseEncode("token", chunk))
        }
        controller.enqueue(sseEncode("done", { offer_id: offerId }))
        controller.close()
        return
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

        const result = await model.generateContentStream(
          buildStreamingPrompt(ctx, merchant)
        )

        for await (const part of result.stream) {
          const text = part.text()
          if (text) controller.enqueue(sseEncode("token", text))
        }

        controller.enqueue(sseEncode("done", { offer_id: offerId }))
        controller.close()
      } catch {
        // Quota / network → fall back to deterministic stream
        for (const chunk of fallbackStreamingChunks(ctx, merchant)) {
          await new Promise((r) => setTimeout(r, 90))
          controller.enqueue(sseEncode("token", chunk))
        }
        controller.enqueue(sseEncode("done", { offer_id: offerId }))
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  })
}
