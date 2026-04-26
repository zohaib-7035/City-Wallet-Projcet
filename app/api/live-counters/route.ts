import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

/**
 * Live-counter endpoint for the /pitch scorecard.
 * Returns aggregate demo metrics (simulated but time-seeded so they grow
 * realistically over the day rather than resetting).
 */
export async function GET() {
  const now = new Date()
  const daySeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()

  // Deterministic but "live-looking" counters that grow through the day
  const offersGenerated = 3 + Math.floor(daySeconds / 220)
  const redemptions = Math.floor(offersGenerated * 0.42)
  const onDeviceSessions = Math.floor(offersGenerated * 0.28)
  const co2SavedKg = Math.round(redemptions * 0.18 * 10) / 10
  const euroInLocal = Math.round(redemptions * 8.5 * 100) / 100
  const trailsCompleted = Math.floor(offersGenerated * 0.15)

  return NextResponse.json({
    offers_generated: offersGenerated,
    redemptions,
    on_device_sessions: onDeviceSessions,
    co2_saved_kg: co2SavedKg,
    euro_in_local: euroInLocal,
    trails_completed: trailsCompleted,
    as_of: now.toISOString(),
  })
}
