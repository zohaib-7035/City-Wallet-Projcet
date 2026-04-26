"use client"

import type { ContextState, Merchant } from "./types"
import { buildStreamingPrompt, fallbackStreamingChunks } from "./streamingPrompt"

// We import lazily so the heavy runtime only loads when the toggle flips
// to "device" — keeps initial bundle / memory tiny.
type WebLLMModule = typeof import("@mlc-ai/web-llm")
type EngineType = Awaited<
  ReturnType<WebLLMModule["CreateMLCEngine"]>
>

const MODEL_ID = "SmolLM2-360M-Instruct-q4f16_1-MLC"

interface ProgressCb {
  (info: { progress: number; text: string }): void
}

let enginePromise: Promise<EngineType | null> | null = null
let engine: EngineType | null = null

export function isWebGPUAvailable(): boolean {
  if (typeof navigator === "undefined") return false
  // @ts-expect-error - gpu is not in default lib.dom.d.ts everywhere
  return Boolean(navigator.gpu)
}

export async function preloadOnDeviceModel(
  onProgress: ProgressCb
): Promise<EngineType | null> {
  if (engine) return engine
  if (!isWebGPUAvailable()) {
    onProgress({
      progress: 0,
      text: "WebGPU not available — falling back to cloud.",
    })
    return null
  }

  if (!enginePromise) {
    enginePromise = (async () => {
      try {
        const webllm = (await import("@mlc-ai/web-llm")) as WebLLMModule
        const eng = await webllm.CreateMLCEngine(MODEL_ID, {
          initProgressCallback: (report) => {
            onProgress({
              progress: report.progress ?? 0,
              text: report.text ?? "Loading…",
            })
          },
        })
        engine = eng
        return eng
      } catch (err) {
        onProgress({
          progress: 0,
          text:
            err instanceof Error
              ? `Model load failed: ${err.message}`
              : "Model load failed.",
        })
        enginePromise = null
        return null
      }
    })()
  }

  return enginePromise
}

export interface OnDeviceStreamHooks {
  onToken: (chunk: string) => void
  onScaffold: (s: {
    offer_id: string
    merchant_name: string
    merchant_id: string
    merchant_emoji: string
    distance_meters: number
    category: Merchant["category"]
    tone: Merchant["rules"]["tone"]
    generated_at: number
  }) => void
  onDone: () => void
  onError: (msg: string) => void
}

const SYSTEM = `You are City-Wallet AI — a hyper-local marketing engine.
Generate one offer that feels custom-made for this exact moment.
Respond with ONLY valid JSON, no markdown fences, no commentary.`

/** Stream offer entirely on-device — nothing leaves the browser. */
export async function streamOfferOnDevice(
  context: ContextState,
  merchant: Merchant,
  hooks: OnDeviceStreamHooks
): Promise<void> {
  const offerId =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `offer_${Date.now()}`

  hooks.onScaffold({
    offer_id: offerId,
    merchant_name: merchant.name,
    merchant_id: merchant.id,
    merchant_emoji: merchant.emoji,
    distance_meters: merchant.distance_meters,
    category: merchant.category,
    tone: merchant.rules.tone,
    generated_at: Date.now(),
  })

  // If engine never loaded — emit deterministic fallback chunks so demo still flows
  if (!engine) {
    for (const chunk of fallbackStreamingChunks(context, merchant)) {
      await new Promise((r) => setTimeout(r, 60))
      hooks.onToken(chunk)
    }
    hooks.onDone()
    return
  }

  try {
    const stream = await engine.chat.completions.create({
      stream: true,
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: buildStreamingPrompt(context, merchant) },
      ],
      temperature: 0.85,
      max_tokens: 384,
    })

    for await (const chunk of stream) {
      const delta = chunk?.choices?.[0]?.delta?.content
      if (typeof delta === "string" && delta.length > 0) {
        hooks.onToken(delta)
      }
    }
    hooks.onDone()
  } catch (err) {
    hooks.onError(err instanceof Error ? err.message : "On-device error")
    // Emit fallback so the UI doesn't freeze
    for (const chunk of fallbackStreamingChunks(context, merchant)) {
      await new Promise((r) => setTimeout(r, 60))
      hooks.onToken(chunk)
    }
    hooks.onDone()
  }
}

export const ON_DEVICE_MODEL_ID = MODEL_ID
