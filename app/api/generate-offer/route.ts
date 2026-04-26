import { NextResponse } from "next/server"
import { generateOffer } from "@/lib/offerGenerator"
import { contextStateFromIntent } from "@/lib/intent"
import { getMerchantWithRuleOverrides } from "@/lib/merchantRules"
import type { ContextState, Merchant, OfferIntentPayload } from "@/lib/types"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

interface Body {
  context?: ContextState
  merchant?: Merchant
  /** Privacy path: no lat/lon — server resolves merchant + DB rules. */
  intent?: OfferIntentPayload
  merchant_id?: string
}

export async function POST(request: Request) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  if (body.intent && body.merchant_id) {
    const merchant = await getMerchantWithRuleOverrides(body.merchant_id)
    if (!merchant) {
      return NextResponse.json({ error: "Unknown merchant_id" }, { status: 404 })
    }
    const ctx = contextStateFromIntent(body.intent, merchant)
    const forModel = ctx.nearest_quiet_merchant ?? merchant
    const offer = await generateOffer(ctx, forModel)
    return NextResponse.json(offer)
  }

  if (!body?.context || !body?.merchant) {
    return NextResponse.json(
      {
        error:
          "Send { context, merchant } (demo) or { intent, merchant_id } (wallet)",
      },
      { status: 400 }
    )
  }

  const offer = await generateOffer(body.context, body.merchant)
  return NextResponse.json(offer)
}
