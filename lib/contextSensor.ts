import type {
  ContextState,
  Merchant,
  TimeData,
  UserBehavior,
  WeatherData,
} from "./types"
import merchantsData from "@/data/merchants.json"
import * as fs from "fs"
import cityConfig from "@/data/cityConfig.json"
import { fetchCityEventsForContext, isEventSignalActive } from "./cityEvents"
import { applyEventCalendarSignal, simulateDemand } from "./demandSimulator"

const COLD_THRESHOLD = cityConfig.weather_cold_threshold_celsius

const MOCK_WEATHER: WeatherData = {
  temp_celsius: 11,
  feels_like: 9,
  description: "overcast clouds",
  main: "Clouds",
  humidity: 78,
  is_cold: true,
  is_raining: false,
  icon_code: "04d",
}

async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY
  if (!apiKey) return MOCK_WEATHER

  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
  try {
    const res = await fetch(url, { next: { revalidate: 600 } })
    if (!res.ok) return MOCK_WEATHER
    const json = await res.json()
    const main = String(json?.weather?.[0]?.main ?? "Clouds")
    const description = String(
      json?.weather?.[0]?.description ?? "overcast clouds"
    )
    const icon_code = String(json?.weather?.[0]?.icon ?? "04d")
    const feels_like = Number(json?.main?.feels_like ?? 9)
    const temp_celsius = Number(json?.main?.temp ?? 11)
    const humidity = Number(json?.main?.humidity ?? 78)
    return {
      temp_celsius,
      feels_like,
      description,
      main,
      humidity,
      is_cold: feels_like < COLD_THRESHOLD,
      is_raining: /rain|drizzle|thunderstorm/i.test(main),
      icon_code,
    }
  } catch {
    return MOCK_WEATHER
  }
}

function buildTimeData(now = new Date()): TimeData {
  const hour = now.getHours()
  let period: TimeData["period"]
  if (hour >= 6 && hour <= 10) period = "morning"
  else if (hour >= 11 && hour <= 13) period = "lunch"
  else if (hour >= 14 && hour <= 17) period = "afternoon"
  else if (hour >= 18 && hour <= 21) period = "evening"
  else period = "night"

  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ]
  const day = days[now.getDay()]
  const formatted = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  })

  return {
    hour,
    day,
    period,
    formatted: `${day} ${formatted}`,
    is_weekend: now.getDay() === 0 || now.getDay() === 6,
  }
}

function inferUserBehavior(time: TimeData): UserBehavior {
  if (time.period === "morning") return "commuting"
  if (time.period === "evening") return "commuting"
  if (time.period === "lunch") return "looking_for_food"
  if (time.period === "afternoon") return "browsing"
  return "browsing"
}

function pickNearestQuietMerchant(merchants: Merchant[]): Merchant | null {
  const quiet = merchants
    .filter((m) => m.demand.status === "quiet")
    .sort((a, b) => a.distance_meters - b.distance_meters)
  return quiet[0] ?? null
}

function buildCompositeState(
  weather: WeatherData,
  time: TimeData,
  merchant: Merchant | null
): string {
  const parts: string[] = []
  parts.push(weather.is_cold ? "cold" : "mild")
  parts.push(weather.is_raining ? "rain" : weather.main.toLowerCase())
  parts.push(`${time.day.toLowerCase()}_${time.period}`)
  if (merchant) {
    parts.push(`${merchant.category}_quiet_${merchant.distance_meters}m`)
  } else {
    parts.push("no_quiet_merchant")
  }
  return parts.join(" + ")
}

function randomAnonId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let out = ""
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}

function buildContextHash(
  weather: WeatherData,
  time: TimeData,
  behavior: UserBehavior,
  merchant: Merchant | null,
  eventNearby: boolean
): string {
  const tags: string[] = []
  if (weather.is_cold) tags.push("COLD")
  if (weather.is_raining) tags.push("RAIN")
  if (weather.main.toLowerCase().includes("cloud")) tags.push("OVERCAST")
  if (weather.main.toLowerCase().includes("clear")) tags.push("CLEAR")
  if (time.period === "lunch") tags.push("LUNCH_HOUR")
  if (time.period === "afternoon") tags.push("AFTERNOON")
  if (behavior === "browsing") tags.push("BROWSING")
  if (behavior === "looking_for_food") tags.push("LOOKING_FOR_FOOD")
  if (merchant) tags.push(`${merchant.category.toUpperCase()}_QUIET`)
  if (eventNearby) tags.push("EVENT_NEARBY")

  const payload = {
    context_tags: tags,
    user_id: `ANON_${randomAnonId()}`,
    city_zone: "STG_OLDTOWN",
  }
  return JSON.stringify(payload)
}

export async function getContext(
  lat: number,
  lon: number
): Promise<ContextState> {
  const weather = await fetchWeather(lat, lon)
  const time = buildTimeData(new Date())
  const nearby_events = await fetchCityEventsForContext()
  const event_signal_active = isEventSignalActive(nearby_events)

  let merchants = simulateDemand(merchantsData as Merchant[])
  merchants = applyEventCalendarSignal(
    merchants,
    nearby_events,
    event_signal_active
  )

  const user_behavior = inferUserBehavior(time)
  const nearest_quiet_merchant = pickNearestQuietMerchant(merchants)
  const composite_state = buildCompositeState(
    weather,
    time,
    nearest_quiet_merchant
  )
  const triggered = nearest_quiet_merchant !== null
  const context_hash = buildContextHash(
    weather,
    time,
    user_behavior,
    nearest_quiet_merchant,
    event_signal_active
  )

  const merchants_nearby = [...merchants].sort(
    (a, b) => a.distance_meters - b.distance_meters
  )

  // #region agent log
  try { fs.appendFileSync('/home/zohaib/Desktop/hacknation/.cursor/debug-17e125.log', JSON.stringify({sessionId:'17e125',location:'contextSensor.ts:getContext',message:'context result',data:{triggered,merchant:nearest_quiet_merchant?.id??null,composite:composite_state,quietCount:merchants_nearby.filter(m=>m.demand.status==='quiet').length},timestamp:Date.now(),runId:'run1',hypothesisId:'B'})+'\n'); } catch {}
  // #endregion

  return {
    weather,
    time,
    user_behavior,
    nearest_quiet_merchant,
    composite_state,
    triggered,
    context_hash,
    merchants_nearby,
    nearby_events,
    event_signal_active,
  }
}
