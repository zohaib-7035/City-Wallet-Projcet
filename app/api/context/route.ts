import { NextResponse } from "next/server"
import { getContext } from "@/lib/contextSensor"
import cityConfig from "@/data/cityConfig.json"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const latParam = searchParams.get("lat")
  const lonParam = searchParams.get("lon")

  const lat = latParam ? Number(latParam) : cityConfig.default_lat
  const lon = lonParam ? Number(lonParam) : cityConfig.default_lon

  const context = await getContext(lat, lon)
  return NextResponse.json(context)
}
