import { NextResponse } from "next/server"
import { generateTrail } from "@/lib/trailGenerator"
import { contextStateFromIntent } from "@/lib/intent"
import merchantsData from "@/data/merchants.json"
import { simulateDemand } from "@/lib/demandSimulator"
import type { Merchant, OfferIntentPayload } from "@/lib/types"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

interface Body {
  intent?: OfferIntentPayload
}

export async function POST(request: Request) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  if (!body.intent) {
    return NextResponse.json(
      { error: "intent payload required" },
      { status: 400 }
    )
  }

  // Pick the first merchant just to satisfy contextStateFromIntent — we
  // don't use it for the trail itself.
  const merchants = simulateDemand(merchantsData as Merchant[])
  const seed = merchants[0]
  if (!seed) {
    return NextResponse.json({ error: "no merchants configured" }, { status: 500 })
  }

  const ctx = contextStateFromIntent(body.intent, seed)
  const trail = await generateTrail(ctx, merchants)
  return NextResponse.json(trail)
}
