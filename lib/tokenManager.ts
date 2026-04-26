import type {
  GeneratedOffer,
  RedemptionToken,
  TokenStatus,
  ValidationResult,
} from "./types"
import { getSupabase, SUPABASE_ENABLED } from "./supabase"

/** Next can bundle this module in multiple server chunks; a plain module Map would split state. */
type GlobalWithMap = typeof globalThis & { __cwtRedeem?: Map<string, RedemptionToken> }
function getMemoryStore() {
  const g = globalThis as GlobalWithMap
  if (!g.__cwtRedeem) g.__cwtRedeem = new Map()
  return g.__cwtRedeem
}

function isExpired(t: RedemptionToken): boolean {
  return Date.now() > t.expires_at
}

/** For consumer polling after QR is shown (merchant validates on POS). */
export async function getTokenStatus(
  tokenId: string
): Promise<{ status: TokenStatus } | { error: string }> {
  if (!tokenId) return { error: "Missing token id" }

  if (SUPABASE_ENABLED) {
    const supabase = getSupabase()
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("redemption_tokens")
          .select("status, expires_at")
          .eq("token_id", tokenId)
          .maybeSingle()

        if (!error && data) {
          const exp = Number(data.expires_at)
          if (Date.now() > exp) {
            return { status: "expired" }
          }
          return { status: data.status as TokenStatus }
        }
      } catch {
        // fall through to memory
      }
    }
  }

  const local = getMemoryStore().get(tokenId)
  if (!local) return { error: "Token not found" }
  if (isExpired(local)) return { status: "expired" }
  return { status: local.status }
}

export async function createToken(
  offer: GeneratedOffer
): Promise<RedemptionToken> {
  const now = Date.now()
  const token: RedemptionToken = {
    token_id: crypto.randomUUID(),
    offer_id: offer.offer_id,
    merchant_id: offer.merchant_id,
    merchant_name: offer.merchant_name,
    discount_percent: offer.discount_percent,
    offer_title: offer.offer_title,
    created_at: now,
    expires_at: now + offer.expiry_minutes * 60_000,
    status: "active",
  }

  if (SUPABASE_ENABLED) {
    const supabase = getSupabase()
    if (supabase) {
      try {
        await supabase.from("redemption_tokens").insert({
          token_id: token.token_id,
          offer_id: token.offer_id,
          merchant_id: token.merchant_id,
          merchant_name: token.merchant_name,
          discount_percent: token.discount_percent,
          offer_title: token.offer_title,
          expires_at: token.expires_at,
          status: token.status,
        })
        await supabase
          .from("offer_logs")
          .insert({
            offer_id: token.offer_id,
            merchant_id: token.merchant_id,
            offer_title: token.offer_title,
            discount_percent: token.discount_percent,
            tone: "warm",
            status: "claimed",
          })
      } catch {
        getMemoryStore().set(token.token_id, token)
      }
    } else {
      getMemoryStore().set(token.token_id, token)
    }
  } else {
    getMemoryStore().set(token.token_id, token)
  }

  // Always mirror to in-memory store so validateToken() works in the same server
  // process even when Supabase row exists but anon RLS blocks SELECT (demo / dev).
  getMemoryStore().set(token.token_id, token)

  return token
}

export async function validateToken(
  tokenId: string
): Promise<ValidationResult> {
  if (!tokenId) return { valid: false, reason: "Missing token id" }

  if (SUPABASE_ENABLED) {
    const supabase = getSupabase()
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("redemption_tokens")
          .select("*")
          .eq("token_id", tokenId)
          .maybeSingle()

        if (error || !data) {
          const local = getMemoryStore().get(tokenId)
          if (!local) return { valid: false, reason: "Token not found" }
          return validateLocal(local)
        }

        const token: RedemptionToken = {
          token_id: data.token_id,
          offer_id: data.offer_id,
          merchant_id: data.merchant_id,
          merchant_name: data.merchant_name,
          discount_percent: data.discount_percent,
          offer_title: data.offer_title,
          created_at: new Date(data.created_at).getTime(),
          expires_at: Number(data.expires_at),
          status: data.status as TokenStatus,
        }

        if (token.status === "redeemed") {
          return { valid: false, reason: "Already redeemed", token }
        }
        if (isExpired(token)) {
          await supabase
            .from("redemption_tokens")
            .update({ status: "expired" })
            .eq("token_id", tokenId)
          return {
            valid: false,
            reason: "Token expired",
            token: { ...token, status: "expired" },
          }
        }

        const { data: updated } = await supabase
          .from("redemption_tokens")
          .update({ status: "redeemed" })
          .eq("token_id", tokenId)
          .select("*")
          .maybeSingle()

        await supabase.from("offer_logs").insert({
          offer_id: token.offer_id,
          merchant_id: token.merchant_id,
          offer_title: token.offer_title,
          discount_percent: token.discount_percent,
          tone: "warm",
          status: "redeemed",
        })

        return {
          valid: true,
          token: {
            ...token,
            status: "redeemed",
            ...(updated ? { expires_at: Number(updated.expires_at) } : {}),
          },
        }
      } catch {
        const local = getMemoryStore().get(tokenId)
        if (!local) return { valid: false, reason: "Token not found" }
        return validateLocal(local)
      }
    }
  }

  const local = getMemoryStore().get(tokenId)
  if (!local) return { valid: false, reason: "Token not found" }
  return validateLocal(local)
}

function validateLocal(token: RedemptionToken): ValidationResult {
  if (token.status === "redeemed") {
    return { valid: false, reason: "Already redeemed", token }
  }
  if (isExpired(token)) {
    token.status = "expired"
    return { valid: false, reason: "Token expired", token }
  }
  token.status = "redeemed"
  getMemoryStore().set(token.token_id, token)
  return { valid: true, token }
}
