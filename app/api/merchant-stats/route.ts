import { NextResponse } from "next/server"
import { getSupabaseServiceRole } from "@/lib/supabaseService"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * Deterministic demo stats seeded from the current hour so numbers look
 * plausible and slowly grow during a demo session — clearly labelled SIM.
 */
function demoStats(merchantId: string) {
  const hour = new Date().getHours()
  const seed = hour + merchantId.length
  const offers_sent_today = 12 + (seed % 9)
  const claims_today = Math.round(offers_sent_today * 0.62)
  const redemptions_today = Math.round(claims_today * 0.71)
  const acceptance_rate_pct = Math.round(
    (redemptions_today / Math.max(1, claims_today)) * 100
  )
  const revenue_eur_est = parseFloat((redemptions_today * 3.6).toFixed(2))
  return {
    merchant_id: merchantId,
    offers_sent_today,
    claims_today,
    redemptions_today,
    acceptance_rate_pct,
    revenue_eur_est,
    live: false,
    message: "Payone demand simulator — connect Supabase for live aggregates.",
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const merchantId = searchParams.get("merchant_id") ?? "M_MUELLER"

  const svc = getSupabaseServiceRole()
  if (!svc) {
    return NextResponse.json(demoStats(merchantId))
  }

  try {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const startIso = start.toISOString()

    const [offersRes, claimsRes, redemptionsRes, revRes] = await Promise.all([
      svc
        .from("offer_logs")
        .select("*", { count: "exact", head: true })
        .eq("merchant_id", merchantId)
        .eq("status", "generated")
        .gte("created_at", startIso),
      svc
        .from("offer_logs")
        .select("*", { count: "exact", head: true })
        .eq("merchant_id", merchantId)
        .eq("status", "claimed")
        .gte("created_at", startIso),
      svc
        .from("redemption_tokens")
        .select("*", { count: "exact", head: true })
        .eq("merchant_id", merchantId)
        .eq("status", "redeemed")
        .gte("created_at", startIso),
      svc
        .from("redemption_tokens")
        .select("discount_percent")
        .eq("merchant_id", merchantId)
        .eq("status", "redeemed")
        .gte("created_at", startIso),
    ])

    // If tables don't exist or any query errors, fall back to demo stats
    if (offersRes.error || claimsRes.error || redemptionsRes.error) {
      return NextResponse.json(demoStats(merchantId))
    }

    const sent = offersRes.count ?? 0
    const claims = claimsRes.count ?? 0
    const redeemed = redemptionsRes.count ?? 0

    // If all zeros (no activity yet), supplement with demo data so dashboard
    // isn't empty during the judge walkthrough
    if (sent === 0 && claims === 0 && redeemed === 0) {
      return NextResponse.json(demoStats(merchantId))
    }

    const acceptance_rate_pct =
      claims + redeemed > 0
        ? Math.round((redeemed / Math.max(1, claims + redeemed)) * 100)
        : 0

    const revenue_eur_est = ((revRes.data ?? []) as Array<{ discount_percent: number }>).reduce(
      (s, r) => s + (Number(r.discount_percent) || 0) * 0.45,
      0
    )

    return NextResponse.json({
      merchant_id: merchantId,
      offers_sent_today: sent,
      claims_today: claims,
      redemptions_today: redeemed,
      acceptance_rate_pct,
      revenue_eur_est: Math.round(revenue_eur_est * 100) / 100,
      live: true,
    })
  } catch {
    return NextResponse.json(demoStats(merchantId))
  }
}
