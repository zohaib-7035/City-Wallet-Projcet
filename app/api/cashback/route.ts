import { NextResponse } from "next/server"
import { simulatePayoneProcessingNote, simulateWeroEuros } from "@/lib/cashbackSim"
import { getSupabaseServiceRole } from "@/lib/supabaseService"
import { getSupabase } from "@/lib/supabase"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

interface Body {
  phase?: "qr_issued" | "redeemed_pos"
  offer_id?: string
  merchant_id?: string
  merchant_name?: string
  token_id?: string
  discount_percent?: number
}

export async function POST(request: Request) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const phase = body.phase
  if (phase !== "qr_issued" && phase !== "redeemed_pos") {
    return NextResponse.json({ error: "Invalid phase" }, { status: 400 })
  }

  const discount = Math.min(99, Math.max(0, Number(body.discount_percent ?? 0)))
  const amount_eur = simulateWeroEuros({ discount_percent: discount, phase })
  const payone_note = simulatePayoneProcessingNote(discount)

  const row = {
    phase,
    offer_id: body.offer_id ?? null,
    merchant_id: body.merchant_id ?? null,
    merchant_name: body.merchant_name ?? null,
    token_id: body.token_id ?? null,
    discount_percent: discount,
    amount_eur,
    currency: "EUR",
    payone_note,
    source: "simulation",
  }

  const svc = getSupabaseServiceRole()
  const anon = getSupabase()

  try {
    if (svc) {
      await svc.from("cashback_simulations").insert(row)
    } else if (anon) {
      await anon.from("cashback_simulations").insert(row)
    }
  } catch {
    // Table may not exist yet — still return success payload for UX
  }

  return NextResponse.json({
    ok: true,
    wero_cashback_eur: amount_eur,
    phase,
    message:
      phase === "qr_issued"
        ? `Wero (simulated): €${amount_eur.toFixed(2)} pending — completes at checkout`
        : `Wero (simulated): €${amount_eur.toFixed(2)} credited to wallet`,
    payone_note,
  })
}
