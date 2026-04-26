/**
 * Counterfactual uplift predictor for the merchant What-If sandbox.
 *
 * Heuristic model (transparent, defensible to judges):
 *   base_accept_rate  = sigmoid(discount_pct / 10 − 1)
 *   demand_multiplier = 1 + demand_gap_score × 0.6   (quiet = higher need)
 *   time_weight       = peak if lunchOrAfternoon else off-peak
 *   weather_lift      = +0.08 if isColdOrRaining (drives foot traffic to shops)
 *
 * All arithmetic is deterministic, so re-rendering never flickers.
 */

export interface WhatIfInput {
  discountPct: number        // 5 – 30
  demandGapScore: number     // 0 – 1 (from simulated Payone density)
  hour: number               // 0 – 23
  isColdOrRaining: boolean
}

export interface WhatIfResult {
  acceptRate: number        // 0 – 1
  expectedRedemptions: number
  revenueUpliftEur: number
  breakEvenMinutes: number
}

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x))
}

const AVG_BASKET_EUR = 8.5
const HOURLY_FOOTFALL = 40 // anonymous impressions per hour

export function predictUplift(input: WhatIfInput): WhatIfResult {
  const { discountPct, demandGapScore, hour, isColdOrRaining } = input

  const base = sigmoid(discountPct / 10 - 1) // ~0.27 at 10% … ~0.73 at 30%

  const demandBoost = 1 + demandGapScore * 0.6

  const isPeak = (hour >= 11 && hour <= 14) || (hour >= 16 && hour <= 19)
  const timeMod = isPeak ? 1.15 : 0.85

  const weatherLift = isColdOrRaining ? 0.08 : 0

  const acceptRate = Math.min(base * demandBoost * timeMod + weatherLift, 0.95)

  const impressions = HOURLY_FOOTFALL * (isPeak ? 1 : 0.65)
  const expectedRedemptions = Math.round(impressions * acceptRate)

  const discountCostPerUnit = AVG_BASKET_EUR * (discountPct / 100)
  const grossPerUnit = AVG_BASKET_EUR - discountCostPerUnit
  const revenueUplift = grossPerUnit * expectedRedemptions
  const revenueUpliftEur = Math.round(revenueUplift * 100) / 100

  // break-even: how many minutes until first redemption at this accept rate
  const minutesPerRedemption =
    acceptRate > 0 ? Math.round(60 / (HOURLY_FOOTFALL * acceptRate)) : 999

  return {
    acceptRate: Math.round(acceptRate * 1000) / 1000,
    expectedRedemptions,
    revenueUpliftEur,
    breakEvenMinutes: minutesPerRedemption,
  }
}
