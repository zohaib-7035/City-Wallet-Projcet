import merchantsData from "@/data/merchants.json"
import type { Merchant, OfferTone } from "./types"
import { getSupabaseServiceRole } from "./supabaseService"

export async function getMerchantWithRuleOverrides(
  merchantId: string
): Promise<Merchant | null> {
  const list = merchantsData as Merchant[]
  const base = list.find((m) => m.id === merchantId)
  if (!base) return null

  const svc = getSupabaseServiceRole()
  if (!svc) return base

  const { data } = await svc
    .from("merchant_rule_settings")
    .select("*")
    .eq("merchant_id", merchantId)
    .maybeSingle()

  if (!data) return base

  const tone = (String(data.tone) as OfferTone) || base.rules.tone
  return {
    ...base,
    rules: {
      ...base.rules,
      max_discount_percent:
        Number(data.max_discount_percent) || base.rules.max_discount_percent,
      tone,
      goal: (data.goal as string)?.trim() || base.rules.goal,
      target_product:
        (data.target_product as string)?.trim() || base.rules.target_product,
      valid_hours:
        (data.valid_hours as string)?.trim() || base.rules.valid_hours,
    },
  }
}
