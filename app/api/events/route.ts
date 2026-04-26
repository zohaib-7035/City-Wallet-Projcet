import { NextResponse } from "next/server"
import { fetchCityEventsForContext } from "@/lib/cityEvents"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * Eventbrite + fallback mock events (same source as contextSensor).
 */
export async function GET() {
  const events = await fetchCityEventsForContext()
  const hasToken = Boolean(
    process.env.EVENTBRITE_PRIVATE_TOKEN || process.env.EVENTBRITE_PUBLIC_TOKEN
  )
  return NextResponse.json({
    events,
    source: hasToken ? "live" : "fixture",
    message: hasToken
      ? undefined
      : "Using cityConfig mock_events (set Eventbrite token for live data)",
  })
}
