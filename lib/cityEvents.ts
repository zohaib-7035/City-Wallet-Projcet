import cityConfig from "@/data/cityConfig.json"
import type { CityEventBrief } from "./types"

interface EbEvent {
  name: { text: string }
  url: string
  start: { local?: string; timezone?: string }
}

interface EbSearchResponse {
  events?: EbEvent[]
}

/**
 * Upcoming Stuttgart-area events for context + demand shaping.
 * Uses Eventbrite when tokens exist; otherwise `cityConfig.mock_events`.
 */
export async function fetchCityEventsForContext(): Promise<CityEventBrief[]> {
  const mock = ((cityConfig as { mock_events?: CityEventBrief[] }).mock_events ??
    []) as CityEventBrief[]

  const privateTok = process.env.EVENTBRITE_PRIVATE_TOKEN
  const publicTok = process.env.EVENTBRITE_PUBLIC_TOKEN

  if (!privateTok && !publicTok) {
    return mock.slice(0, 5)
  }

  const params = new URLSearchParams({
    "location.address": "Stuttgart, Germany",
    "location.within": "25km",
    expand: "venue",
    sort_by: "date",
  })
  const url = `https://www.eventbriteapi.com/v3/events/search/?${params.toString()}`

  async function searchWithBearer(t: string) {
    return fetch(url, {
      headers: {
        Authorization: `Bearer ${t}`,
        Accept: "application/json",
      },
      next: { revalidate: 300 },
    })
  }

  try {
    let res: Response | null = null
    if (privateTok) res = await searchWithBearer(privateTok)
    if ((!res || !res.ok) && publicTok) res = await searchWithBearer(publicTok)
    if (!res || !res.ok) return mock.slice(0, 5)

    const data = (await res.json()) as EbSearchResponse
    const raw = data.events ?? []
    if (!raw.length) return mock.slice(0, 5)

    return raw.slice(0, 5).map((e) => ({
      title: e.name?.text ?? "Event",
      url: e.url,
      start_local: e.start?.local ?? "",
    }))
  } catch {
    return mock.slice(0, 5)
  }
}

export function isEventSignalActive(events: CityEventBrief[]): boolean {
  if (!events.length) return false
  const now = Date.now()
  return events.some((e) => {
    if (!e.start_local) return true
    const t = new Date(e.start_local).getTime()
    if (Number.isNaN(t)) return true
    const hours = (t - now) / 36e5
    return hours > -6 && hours < 48
  })
}
