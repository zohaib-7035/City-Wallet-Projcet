import { NextResponse } from "next/server"
import { validateToken } from "@/lib/tokenManager"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

interface Body {
  tokenId?: string
}

export async function POST(request: Request) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  if (!body?.tokenId) {
    return NextResponse.json({ error: "tokenId required" }, { status: 400 })
  }

  const result = await validateToken(body.tokenId)
  return NextResponse.json(result)
}
