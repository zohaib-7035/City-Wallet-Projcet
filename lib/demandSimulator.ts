import type { CityEventBrief, Merchant, MerchantStatus } from "./types"

const QUIET_THRESHOLD = 0.4
const BUSY_THRESHOLD = 0.2

export function simulateDemand(merchants: Merchant[]): Merchant[] {
  return merchants.map((m) => {
    const noise = 1 + (Math.random() * 0.3 - 0.15)
    const current = Math.max(0, Math.round(m.demand.current_tx_volume * noise))
    const normal = Math.max(1, m.demand.normal_tx_volume)
    const gap = (normal - current) / normal

    let status: MerchantStatus
    if (gap > QUIET_THRESHOLD) status = "quiet"
    else if (gap < BUSY_THRESHOLD) status = "busy"
    else status = "normal"

    return {
      ...m,
      demand: {
        ...m.demand,
        current_tx_volume: current,
        demand_gap_score: parseFloat(gap.toFixed(2)),
        status,
      },
    }
  })
}

/**
 * When a city-scale event is near, model a mild pre-event footfall dip so
 * Payone-style density can surface more quiet merchants (hackathon demo).
 */
export function applyEventCalendarSignal(
  merchants: Merchant[],
  events: CityEventBrief[],
  signalActive: boolean
): Merchant[] {
  if (!signalActive || !events.length) return merchants

  return merchants.map((m) => {
    const dip = m.category === "retail" ? 2 : 3
    const current = Math.max(0, m.demand.current_tx_volume - dip)
    const normal = Math.max(1, m.demand.normal_tx_volume)
    const gap = (normal - current) / normal

    let status: MerchantStatus
    if (gap > QUIET_THRESHOLD) status = "quiet"
    else if (gap < BUSY_THRESHOLD) status = "busy"
    else status = "normal"

    return {
      ...m,
      demand: {
        ...m.demand,
        current_tx_volume: current,
        demand_gap_score: parseFloat(gap.toFixed(2)),
        status,
      },
    }
  })
}
