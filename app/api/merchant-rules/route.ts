import { NextResponse } from "next/server"
import merchantsData from "@/data/merchants.json"
import { getSupabaseServiceRole } from "@/lib/supabaseService"
import type { Merchant, OfferTone } from "@/lib/types"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const DEFAULT_ID = "M_MUELLER"

function baseMerchant(id: string): Merchant | null {
  const list = merchantsData as Merchant[]
  return list.find((m) => m.id === id) ?? null
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const merchantId = searchParams.get("merchant_id") ?? DEFAULT_ID
  const base = baseMerchant(merchantId)
  if (!base) {
    return NextResponse.json({ error: "Unknown merchant" }, { status: 404 })
  }

  const svc = getSupabaseServiceRole()
  if (!svc) {
    return NextResponse.json({
      merchant_id: merchantId,
      ...base.rules,
      persisted: false,
    })
  }

  const { data } = await svc
    .from("merchant_rule_settings")
    .select("*")
    .eq("merchant_id", merchantId)
    .maybeSingle()

  if (!data) {
    return NextResponse.json({
      merchant_id: merchantId,
      ...base.rules,
      persisted: false,
    })
  }

  return NextResponse.json({
    merchant_id: merchantId,
    max_discount_percent: Number(data.max_discount_percent),
    tone: String(data.tone) as OfferTone,
    goal: String(data.goal),
    target_product: String(data.target_product),
    valid_hours: String(data.valid_hours),
    persisted: true,
  })
}

export async function POST(request: Request) {
  const svc = getSupabaseServiceRole()
  if (!svc) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY required to persist rules" },
      { status: 503 }
    )
  }

  let body: {
    merchant_id?: string
    max_discount_percent?: number
    tone?: OfferTone
    goal?: string
    target_product?: string
    valid_hours?: string
  }
  try {
    body = (await request.json()) as typeof body
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const merchantId = body.merchant_id ?? DEFAULT_ID
  const base = baseMerchant(merchantId)
  if (!base) {
    return NextResponse.json({ error: "Unknown merchant" }, { status: 404 })
  }

  const max_discount_percent = Math.min(
    35,
    Math.max(
      5,
      Number(body.max_discount_percent ?? base.rules.max_discount_percent)
    )
  )
  const tone = (body.tone ?? base.rules.tone) as OfferTone
  const goal = (body.goal ?? base.rules.goal).trim() || base.rules.goal
  const target_product =
    (body.target_product ?? base.rules.target_product).trim() ||
    base.rules.target_product
  const valid_hours =
    (body.valid_hours ?? base.rules.valid_hours).trim() ||
    base.rules.valid_hours

  const { error } = await svc.from("merchant_rule_settings").upsert(
    {
      merchant_id: merchantId,
      max_discount_percent,
      tone,
      goal,
      target_product,
      valid_hours,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "merchant_id" }
  )

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    merchant_id: merchantId,
    max_discount_percent,
    tone,
    goal,
    target_product,
    valid_hours,
    persisted: true,
  })
}
