/**
 * Payone / Wero are SIMULATED — no real PSP or payout integration.
 * Amounts are deterministic from offer inputs for demo repeatability.
 */

export type CashbackPhase = "qr_issued" | "redeemed_pos"

export function simulateWeroEuros(input: {
  discount_percent: number
  phase: CashbackPhase
}): number {
  const base = Math.min(3.5, 0.12 * input.discount_percent)
  const phaseBoost = input.phase === "redeemed_pos" ? 0.25 : 0.1
  const raw = base + phaseBoost
  return Math.round(raw * 100) / 100
}

export function simulatePayoneProcessingNote(
  discount_percent: number
): string {
  return `Simulated Payone-style capture: discount ${discount_percent}% applied at POS (no live PSP in demo).`
}
