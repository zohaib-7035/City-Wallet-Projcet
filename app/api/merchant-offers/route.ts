import { NextResponse } from "next/server"
import { getSupabaseServiceRole } from "@/lib/supabaseService"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/** Demo rows shown when Supabase tables are not yet set up. */
function demoRows() {
  const now = Date.now()
  const min = 60_000
  return [
    {
      offer: "Cold outside? Warm inside.",
      discount: 18,
      status: "redeemed",
      created_at: new Date(now - 7 * min).toISOString(),
    },
    {
      offer: "Tuesday lunch sorted",
      discount: 15,
      status: "redeemed",
      created_at: new Date(now - 22 * min).toISOString(),
    },
    {
      offer: "Escape the rain ☔",
      discount: 20,
      status: "claimed",
      created_at: new Date(now - 35 * min).toISOString(),
    },
    {
      offer: "Afternoon pause incoming",
      discount: 12,
      status: "expired",
      created_at: new Date(now - 58 * min).toISOString(),
    },
    {
      offer: "Start the morning right",
      discount: 10,
      status: "redeemed",
      created_at: new Date(now - 90 * min).toISOString(),
    },
  ]
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const merchantId = searchParams.get("merchant_id") ?? "M_MUELLER"
  const limit = Math.min(Number(searchParams.get("limit") ?? 20), 50)

  const svc = getSupabaseServiceRole()
  if (!svc) {
    return NextResponse.json({ rows: demoRows(), live: false })
  }

  try {
    const { data, error } = await svc
      .from("offer_logs")
      .select("offer_title, discount_percent, status, created_at")
      .eq("merchant_id", merchantId)
      .order("created_at", { ascending: false })
      .limit(limit)

    if (error) {
      // Table might not exist yet — return demo rows
      return NextResponse.json({ rows: demoRows(), live: false })
    }

    const rows = (data ?? []).map((r) => ({
      offer: r.offer_title ?? "—",
      discount: Number(r.discount_percent) || 0,
      status: r.status as string,
      created_at: r.created_at as string,
    }))

    // Supplement with demo rows if table is empty
    if (rows.length === 0) {
      return NextResponse.json({ rows: demoRows(), live: false })
    }

    return NextResponse.json({ rows, live: true })
  } catch {
    return NextResponse.json({ rows: demoRows(), live: false })
  }
}
