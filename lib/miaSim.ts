/**
 * Mia Live simulation engine.
 *
 * Pure functions — no side effects, easily testable.
 */

import type { WeatherData, TimeData, Merchant, ContextState } from "@/lib/types"
import { MIA_PATH, SIM_START_HOUR, TOTAL_SIM_MINUTES, type Waypoint } from "@/lib/miaPath"

export interface MiaPosition {
  lat: number
  lon: number
  /** Waypoint segment index (0-based) */
  segmentIdx: number
  /** Interpolation progress within segment [0, 1] */
  t: number
  /** Simulated minutes elapsed since start */
  simMinute: number
  /** Current waypoint label */
  label: string
  /** Total meters walked */
  metersWalked: number
}

export interface SimOffer {
  id: string
  merchantId: string
  merchantName: string
  merchantEmoji: string
  lat: number
  lon: number
  firedAt: number // Date.now()
}

/** Haversine distance in metres between two lat/lon points */
export function haversineM(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6_371_000
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/** Linear interpolation between two waypoints */
export function interpolatePos(
  a: Waypoint,
  b: Waypoint,
  t: number
): { lat: number; lon: number } {
  return {
    lat: a.lat + (b.lat - a.lat) * t,
    lon: a.lon + (b.lon - a.lon) * t,
  }
}

/** Distance in metres between two waypoints */
function segmentLength(a: Waypoint, b: Waypoint): number {
  return haversineM(a.lat, a.lon, b.lat, b.lon)
}

/**
 * Advance Mia's position by `deltaMeters` along the path.
 * Returns the new MiaPosition and whether the loop completed.
 */
export function advancePosition(
  prev: MiaPosition,
  deltaMeters: number
): { pos: MiaPosition; looped: boolean } {
  let { segmentIdx, t, metersWalked } = prev

  let remaining = deltaMeters
  let looped = false

  while (remaining > 0) {
    const a = MIA_PATH[segmentIdx]
    const b = MIA_PATH[segmentIdx + 1]

    if (!b) {
      // End of path — loop back
      looped = true
      segmentIdx = 0
      t = 0
      remaining = 0
      break
    }

    const segLen = segmentLength(a, b)
    const alreadyTravelled = t * segLen
    const distToEnd = segLen - alreadyTravelled

    if (remaining >= distToEnd) {
      remaining -= distToEnd
      segmentIdx += 1
      t = 0

      // If we hit the last waypoint, loop
      if (segmentIdx >= MIA_PATH.length - 1) {
        looped = true
        segmentIdx = 0
        remaining = 0
        break
      }
    } else {
      t += remaining / segLen
      remaining = 0
    }
  }

  metersWalked += deltaMeters

  const a = MIA_PATH[segmentIdx]
  const b = MIA_PATH[Math.min(segmentIdx + 1, MIA_PATH.length - 1)]
  const interpolated = interpolatePos(a, b, Math.min(t, 1))

  // Simulated minute based on path progress
  const totalPathLen = MIA_PATH.reduce((acc, _, i) => {
    if (i === 0) return 0
    return acc + segmentLength(MIA_PATH[i - 1], MIA_PATH[i])
  }, 0)
  const progressFrac = Math.min(metersWalked / totalPathLen, 1)
  const simMinute = progressFrac * TOTAL_SIM_MINUTES

  return {
    pos: {
      lat: interpolated.lat,
      lon: interpolated.lon,
      segmentIdx,
      t,
      simMinute,
      label: a.label,
      metersWalked,
    },
    looped,
  }
}

/** Initial position at the start of the path */
export function initialPosition(): MiaPosition {
  return {
    lat: MIA_PATH[0].lat,
    lon: MIA_PATH[0].lon,
    segmentIdx: 0,
    t: 0,
    simMinute: 0,
    label: MIA_PATH[0].label,
    metersWalked: 0,
  }
}

/** Returns merchants within `radiusM` of current position that are "quiet" */
export function nearbyQuietMerchants(
  pos: MiaPosition,
  merchants: Merchant[],
  radiusM = 80
): Merchant[] {
  return merchants.filter((m) => {
    const dist = haversineM(pos.lat, pos.lon, m.lat, m.lon)
    return dist <= radiusM && m.demand.status === "quiet"
  })
}

/**
 * Drift weather slightly as Mia walks — simulated clouds rolling in.
 * Keeps it realistic: temp drops ~1°C over the walk, humidity rises slightly.
 */
export function driftWeather(base: WeatherData, simMinute: number): WeatherData {
  const progress = simMinute / TOTAL_SIM_MINUTES
  return {
    ...base,
    temp_celsius: Math.round((base.temp_celsius - progress * 1.5) * 10) / 10,
    feels_like: Math.round((base.feels_like - progress * 1.8) * 10) / 10,
    humidity: Math.min(95, Math.round(base.humidity + progress * 8)),
    is_cold: base.temp_celsius - progress * 1.5 < 15,
    // After 8 minutes clouds roll in
    main: simMinute > 8 && base.main === "Clear" ? "Clouds" : base.main,
    description:
      simMinute > 8 && base.main === "Clear"
        ? "overcast clouds"
        : base.description,
    icon_code:
      simMinute > 8 && base.main === "Clear" ? "04d" : base.icon_code,
  }
}

/** Derive simulated hour from simMinute */
export function simHour(simMinute: number): number {
  return SIM_START_HOUR + simMinute / 60
}

/** Build a TimeData snapshot for the sim */
export function simTimeData(simMinute: number): TimeData {
  const totalMins = SIM_START_HOUR * 60 + simMinute
  const h = Math.floor(totalMins / 60)
  const m = Math.floor(totalMins % 60)
  const hour = h % 24
  const period =
    hour < 11
      ? "morning"
      : hour < 14
        ? "lunch"
        : hour < 18
          ? "afternoon"
          : hour < 21
            ? "evening"
            : "night"
  return {
    hour,
    day: "Tuesday",
    period,
    formatted: `Tuesday ${String(hour).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
    is_weekend: false,
  }
}

/** Build a ContextState for the current sim moment (used to call generate-offer-stream) */
export function buildSimContext(
  pos: MiaPosition,
  weather: WeatherData,
  merchant: Merchant
): ContextState {
  const time = simTimeData(pos.simMinute)
  const tags: string[] = []
  if (weather.is_cold) tags.push("COLD")
  if (weather.is_raining) tags.push("RAINING")
  if (weather.main === "Clouds") tags.push("OVERCAST")
  if (time.period === "lunch") tags.push("LUNCH_HOUR")
  if (time.period === "afternoon") tags.push("AFTERNOON")
  tags.push(`${merchant.category.toUpperCase()}_QUIET`)

  return {
    weather,
    time,
    user_behavior: "browsing",
    nearest_quiet_merchant: merchant,
    composite_state: `mia_sim + ${tags.join(" + ")}`,
    triggered: true,
    context_hash: JSON.stringify({
      context_tags: tags,
      user_id: "ANON_MIA_SIM",
      city_zone: "STG_OLDTOWN",
    }),
  }
}
