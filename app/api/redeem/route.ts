import { NextResponse } from "next/server"
import { createToken } from "@/lib/tokenManager"
import type { GeneratedOffer } from "@/lib/types"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

interface Body {
  offer?: GeneratedOffer
}

export async function POST(request: Request) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  if (!body?.offer?.offer_id) {
    return NextResponse.json(
      { error: "offer with offer_id required" },
      { status: 400 }
    )
  }

  try {
    const token = await createToken(body.offer)
    return NextResponse.json(token)
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
