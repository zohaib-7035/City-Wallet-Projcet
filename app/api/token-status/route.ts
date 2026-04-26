import { NextResponse } from "next/server"
import { getTokenStatus } from "@/lib/tokenManager"
import { getSupabaseServiceRole } from "@/lib/supabaseService"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const tokenId = searchParams.get("tokenId") ?? searchParams.get("id")
  if (!tokenId) {
    return NextResponse.json({ error: "tokenId required" }, { status: 400 })
  }

  const svc = getSupabaseServiceRole()
  if (svc) {
    const { data } = await svc
      .from("redemption_tokens")
      .select("status, expires_at")
      .eq("token_id", tokenId)
      .maybeSingle()

    if (data) {
      const exp = Number(data.expires_at)
      if (Number.isFinite(exp) && Date.now() > exp) {
        return NextResponse.json({ status: "expired" })
      }
      return NextResponse.json({ status: data.status })
    }
  }

  const result = await getTokenStatus(tokenId)
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 404 })
  }
  return NextResponse.json(result)
}
