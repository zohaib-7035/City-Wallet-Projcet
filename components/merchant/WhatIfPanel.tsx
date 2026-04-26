"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { predictUplift } from "@/lib/counterfactual"

const DEFAULT_HOUR = new Date().getHours()

export default function WhatIfPanel() {
  const [discountPct, setDiscountPct] = useState(15)
  const [demandGap, setDemandGap] = useState(0.5)
  const [hour, setHour] = useState(DEFAULT_HOUR)
  const [coldOrRain, setColdOrRain] = useState(true)

  const [generatingOffer, setGeneratingOffer] = useState(false)
  const [offerPreview, setOfferPreview] = useState<string | null>(null)

  const result = useMemo(
    () =>
      predictUplift({
        discountPct,
        demandGapScore: demandGap,
        hour,
        isColdOrRaining: coldOrRain,
      }),
    [discountPct, demandGap, hour, coldOrRain]
  )

  async function generatePreviewOffer() {
    setGeneratingOffer(true)
    setOfferPreview(null)
    try {
      const res = await fetch("/api/generate-offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          context: {
            weather: {
              temp_celsius: coldOrRain ? 9 : 22,
              feels_like: coldOrRain ? 7 : 20,
              description: coldOrRain ? "overcast clouds" : "clear sky",
              main: coldOrRain ? "Clouds" : "Clear",
              humidity: coldOrRain ? 80 : 45,
              is_cold: coldOrRain,
              is_raining: coldOrRain,
              icon_code: coldOrRain ? "10d" : "01d",
            },
            time: {
              hour,
              day: "Tuesday",
              period:
                hour < 12
                  ? "morning"
                  : hour < 15
                    ? "lunch"
                    : hour < 18
                      ? "afternoon"
                      : "evening",
              formatted: `Tuesday ${String(hour).padStart(2, "0")}:00`,
              is_weekend: false,
            },
            user_behavior: "browsing",
            composite_state: `what_if_sim_h${hour}_d${Math.round(demandGap * 10)}`,
            triggered: true,
            context_hash: JSON.stringify({
              context_tags: ["WHAT_IF_SIM"],
              user_id: "ANON_SIM",
              city_zone: "STG_OLDTOWN",
            }),
            nearest_quiet_merchant: null,
          },
          merchant: {
            id: "M_WHATIF",
            name: "Your merchant",
            category: "cafe",
            emoji: "🏪",
            address: "Marktplatz, Stuttgart",
            lat: 48.7758,
            lon: 9.1829,
            distance_meters: 120,
            demand: {
              demand_gap_score: demandGap,
              current_tx_volume: Math.round((1 - demandGap) * 20),
              normal_tx_volume: 20,
              status: demandGap > 0.4 ? "quiet" : "normal",
              active_goals: ["FILL_QUIET_HOURS"],
            },
            rules: {
              max_discount_percent: discountPct,
              goal: `Fill hour ${hour} with ${discountPct}% off`,
              target_product: "featured item",
              valid_hours: `${String(hour).padStart(2, "0")}:00-${String(hour + 2).padStart(2, "0")}:00`,
              tone: coldOrRain ? "cozy" : "energetic",
            },
          },
        }),
      })
      const data = (await res.json()) as { offer_title?: string; offer_text?: string }
      setOfferPreview(
        data.offer_title && data.offer_text
          ? `"${data.offer_title}" — ${data.offer_text}`
          : null
      )
    } catch {
      setOfferPreview("Could not generate preview. Check API key.")
    } finally {
      setGeneratingOffer(false)
    }
  }

  const acceptPct = Math.round(result.acceptRate * 100)

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
      <div className="mb-4 flex items-center gap-2">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-violet-600 text-base text-white shadow-sm">
          🔬
        </div>
        <div>
          <h3 className="text-sm font-black text-slate-900">
            What-If Simulator
          </h3>
          <p className="text-[11px] text-slate-500">
            Predict uplift before running a campaign
          </p>
        </div>
        <span className="ml-auto rounded-full bg-fuchsia-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-fuchsia-600">
          Heuristic model
        </span>
      </div>

      {/* Sliders */}
      <div className="space-y-4">
        <div>
          <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Max discount</span>
            <span className="font-mono font-bold text-slate-900">
              {discountPct}%
            </span>
          </label>
          <input
            type="range"
            min={5}
            max={30}
            step={1}
            value={discountPct}
            onChange={(e) => setDiscountPct(Number(e.target.value))}
            className="w-full accent-violet-600"
          />
        </div>

        <div>
          <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Demand gap (Payone quietness)</span>
            <span className="font-mono font-bold text-slate-900">
              {Math.round(demandGap * 100)}%
            </span>
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={demandGap}
            onChange={(e) => setDemandGap(Number(e.target.value))}
            className="w-full accent-violet-600"
          />
        </div>

        <div>
          <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Target hour</span>
            <span className="font-mono font-bold text-slate-900">
              {String(hour).padStart(2, "0")}:00
            </span>
          </label>
          <input
            type="range"
            min={6}
            max={22}
            step={1}
            value={hour}
            onChange={(e) => setHour(Number(e.target.value))}
            className="w-full accent-violet-600"
          />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600">
            Cold / raining weather
          </span>
          <button
            type="button"
            onClick={() => setColdOrRain((v) => !v)}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              coldOrRain ? "bg-violet-600" : "bg-slate-200"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                coldOrRain ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Results */}
      <motion.div
        key={`${discountPct}-${demandGap}-${hour}-${coldOrRain}`}
        initial={{ opacity: 0.7, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="mt-5 grid grid-cols-2 gap-3"
      >
        <div className="rounded-2xl bg-violet-50 p-3 text-center">
          <p className="text-2xl font-black text-violet-700">{acceptPct}%</p>
          <p className="text-[11px] text-violet-600">Predicted accept rate</p>
        </div>
        <div className="rounded-2xl bg-emerald-50 p-3 text-center">
          <p className="text-2xl font-black text-emerald-700">
            {result.expectedRedemptions}
          </p>
          <p className="text-[11px] text-emerald-600">Expected redemptions/hr</p>
        </div>
        <div className="rounded-2xl bg-amber-50 p-3 text-center">
          <p className="text-2xl font-black text-amber-700">
            €{result.revenueUpliftEur}
          </p>
          <p className="text-[11px] text-amber-600">Revenue uplift / hr</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-3 text-center">
          <p className="text-2xl font-black text-slate-700">
            {result.breakEvenMinutes}
            <span className="text-base">m</span>
          </p>
          <p className="text-[11px] text-slate-500">First redemption in</p>
        </div>
      </motion.div>

      {/* Inline bar chart — baseline vs simulated */}
      <div className="mt-4 space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
          Comparison
        </p>
        {[
          {
            label: "No offer (baseline)",
            value: 0.05,
            color: "bg-slate-200",
          },
          {
            label: `With ${discountPct}% offer`,
            value: result.acceptRate,
            color: "bg-violet-500",
          },
        ].map((row) => (
          <div key={row.label} className="flex items-center gap-2">
            <span className="w-36 shrink-0 text-[11px] text-slate-600">
              {row.label}
            </span>
            <div className="flex-1 rounded-full bg-slate-100">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.round(row.value * 100)}%` }}
                transition={{ duration: 0.5 }}
                className={`h-3 rounded-full ${row.color}`}
              />
            </div>
            <span className="w-8 text-right text-[11px] font-bold text-slate-700">
              {Math.round(row.value * 100)}%
            </span>
          </div>
        ))}
      </div>

      {/* Generate AI offer button */}
      <button
        type="button"
        onClick={generatePreviewOffer}
        disabled={generatingOffer}
        className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 text-sm font-bold text-white shadow transition hover:brightness-110 disabled:opacity-60"
      >
        {generatingOffer ? (
          <>
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Generating AI preview…
          </>
        ) : (
          "Generate AI offer with these rules →"
        )}
      </button>

      {offerPreview && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 rounded-2xl bg-gradient-to-br from-violet-50 to-fuchsia-50 p-4 text-sm leading-relaxed text-slate-700 ring-1 ring-violet-100"
        >
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-violet-400">
            AI-generated offer preview
          </p>
          {offerPreview}
        </motion.div>
      )}

      <p className="mt-3 text-[10px] leading-relaxed text-slate-400">
        Model: logistic accept curve × demand gap × time weight × weather lift.
        Revenue = gross basket × redemptions. All figures are predictions, not
        guarantees.
      </p>
    </div>
  )
}
