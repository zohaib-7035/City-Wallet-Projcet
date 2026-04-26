"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import OfferCard from "@/components/offer/OfferCard"
import OfferSkeleton from "@/components/offer/OfferSkeleton"
import type {
  ContextState,
  GeneratedOffer,
  Merchant,
  OfferTone,
  WeatherData,
} from "@/lib/types"

interface Scenario {
  id: "cold_rain_cafe" | "sunny_bakery" | "cold_pharmacy"
  title: string
  preview: string
  emoji: string
  cta: string
  accent: string
  context: ContextState
  merchant: Merchant
}

function makeWeather(
  temp: number,
  description: string,
  is_raining: boolean,
  main: string
): WeatherData {
  return {
    temp_celsius: temp,
    feels_like: temp - 2,
    description,
    main,
    humidity: 70,
    is_cold: temp < 15,
    is_raining,
    icon_code: is_raining ? "10d" : main === "Clouds" ? "04d" : "01d",
  }
}

const SCENARIOS: Scenario[] = [
  {
    id: "cold_rain_cafe",
    title: "Cold Rain · Café Müller",
    preview: "11°C · overcast · café 80m · quiet",
    emoji: "☕",
    cta: "Launch scenario →",
    accent: "from-indigo-500 to-fuchsia-500",
    context: {
      weather: makeWeather(11, "overcast clouds", false, "Clouds"),
      time: {
        hour: 13,
        day: "Tuesday",
        period: "lunch",
        formatted: "Tuesday 13:30",
        is_weekend: false,
      },
      user_behavior: "browsing",
      composite_state: "cold + clouds + tuesday_lunch + cafe_quiet_80m",
      triggered: true,
      context_hash: JSON.stringify({
        context_tags: ["COLD", "OVERCAST", "LUNCH_HOUR", "CAFE_QUIET"],
        user_id: "ANON_9X2K",
        city_zone: "STG_OLDTOWN",
      }),
      nearest_quiet_merchant: {
        id: "M_MUELLER",
        name: "Café Müller",
        category: "cafe",
        emoji: "☕",
        address: "Marktplatz 4, Stuttgart",
        lat: 48.7754,
        lon: 9.1822,
        distance_meters: 80,
        demand: {
          demand_gap_score: 0.52,
          current_tx_volume: 8,
          normal_tx_volume: 17,
          status: "quiet",
          active_goals: ["FILL_QUIET_HOURS"],
        },
        rules: {
          max_discount_percent: 20,
          goal: "Fill quiet 11-14 window",
          target_product: "fresh cappuccino",
          valid_hours: "11:00-14:00",
          tone: "cozy",
        },
      },
    },
    merchant: {
      id: "M_MUELLER",
      name: "Café Müller",
      category: "cafe",
      emoji: "☕",
      address: "Marktplatz 4, Stuttgart",
      lat: 48.7754,
      lon: 9.1822,
      distance_meters: 80,
      demand: {
        demand_gap_score: 0.52,
        current_tx_volume: 8,
        normal_tx_volume: 17,
        status: "quiet",
        active_goals: ["FILL_QUIET_HOURS"],
      },
      rules: {
        max_discount_percent: 20,
        goal: "Fill quiet 11-14 window",
        target_product: "fresh cappuccino",
        valid_hours: "11:00-14:00",
        tone: "cozy",
      },
    },
  },
  {
    id: "sunny_bakery",
    title: "Sunny Day · Bakery",
    preview: "22°C · clear · bakery 145m · quiet",
    emoji: "🥐",
    cta: "Launch scenario →",
    accent: "from-amber-400 to-orange-500",
    context: {
      weather: makeWeather(22, "clear sky", false, "Clear"),
      time: {
        hour: 15,
        day: "Wednesday",
        period: "afternoon",
        formatted: "Wednesday 15:10",
        is_weekend: false,
      },
      user_behavior: "browsing",
      composite_state: "mild + clear + wednesday_afternoon + bakery_quiet_145m",
      triggered: true,
      context_hash: JSON.stringify({
        context_tags: ["CLEAR", "AFTERNOON", "BROWSING", "BAKERY_QUIET"],
        user_id: "ANON_4M7P",
        city_zone: "STG_OLDTOWN",
      }),
      nearest_quiet_merchant: {
        id: "M_SCHOLL",
        name: "Bäckerei Scholl",
        category: "bakery",
        emoji: "🥐",
        address: "Königstraße 21, Stuttgart",
        lat: 48.7766,
        lon: 9.1815,
        distance_meters: 145,
        demand: {
          demand_gap_score: 0.48,
          current_tx_volume: 11,
          normal_tx_volume: 21,
          status: "quiet",
          active_goals: ["CLEAR_FRESH_BATCH"],
        },
        rules: {
          max_discount_percent: 25,
          goal: "Move fresh batch before it ages",
          target_product: "warm croissants",
          valid_hours: "11:30-15:00",
          tone: "warm",
        },
      },
    },
    merchant: {
      id: "M_SCHOLL",
      name: "Bäckerei Scholl",
      category: "bakery",
      emoji: "🥐",
      address: "Königstraße 21, Stuttgart",
      lat: 48.7766,
      lon: 9.1815,
      distance_meters: 145,
      demand: {
        demand_gap_score: 0.48,
        current_tx_volume: 11,
        normal_tx_volume: 21,
        status: "quiet",
        active_goals: ["CLEAR_FRESH_BATCH"],
      },
      rules: {
        max_discount_percent: 25,
        goal: "Move fresh batch before it ages",
        target_product: "warm croissants",
        valid_hours: "11:30-15:00",
        tone: "warm",
      },
    },
  },
  {
    id: "cold_pharmacy",
    title: "Cold · Pharmacy",
    preview: "8°C · overcast · pharmacy 95m · quiet",
    emoji: "💊",
    cta: "Launch scenario →",
    accent: "from-emerald-400 to-teal-500",
    context: {
      weather: makeWeather(8, "overcast clouds", false, "Clouds"),
      time: {
        hour: 11,
        day: "Tuesday",
        period: "lunch",
        formatted: "Tuesday 11:20",
        is_weekend: false,
      },
      user_behavior: "browsing",
      composite_state: "cold + clouds + tuesday_lunch + pharmacy_quiet_95m",
      triggered: true,
      context_hash: JSON.stringify({
        context_tags: ["COLD", "OVERCAST", "LUNCH_HOUR", "PHARMACY_QUIET"],
        user_id: "ANON_7QR2",
        city_zone: "STG_OLDTOWN",
      }),
      nearest_quiet_merchant: {
        id: "M_APOTHEKE",
        name: "Apotheke am Markt",
        category: "pharmacy",
        emoji: "💊",
        address: "Marktstraße 9, Stuttgart",
        lat: 48.7747,
        lon: 9.1829,
        distance_meters: 95,
        demand: {
          demand_gap_score: 0.46,
          current_tx_volume: 7,
          normal_tx_volume: 13,
          status: "quiet",
          active_goals: ["WELLNESS_QUIET_HOURS"],
        },
        rules: {
          max_discount_percent: 18,
          goal: "Drive midday wellness traffic",
          target_product: "vitamin D + herbal tea",
          valid_hours: "10:00-16:00",
          tone: "fresh",
        },
      },
    },
    merchant: {
      id: "M_APOTHEKE",
      name: "Apotheke am Markt",
      category: "pharmacy",
      emoji: "💊",
      address: "Marktstraße 9, Stuttgart",
      lat: 48.7747,
      lon: 9.1829,
      distance_meters: 95,
      demand: {
        demand_gap_score: 0.46,
        current_tx_volume: 7,
        normal_tx_volume: 13,
        status: "quiet",
        active_goals: ["WELLNESS_QUIET_HOURS"],
      },
      rules: {
        max_discount_percent: 18,
        goal: "Drive midday wellness traffic",
        target_product: "vitamin D + herbal tea",
        valid_hours: "10:00-16:00",
        tone: "fresh",
      },
    },
  },
]

export default function DemoOrchestrator() {
  const router = useRouter()
  const [active, setActive] = useState<Scenario | null>(null)
  const [offer, setOffer] = useState<GeneratedOffer | null>(null)
  const [loading, setLoading] = useState(false)

  const [maxDiscount, setMaxDiscount] = useState<number>(20)
  const [goal, setGoal] = useState<string>(
    "Fill the quiet 11:00-14:00 window"
  )
  const [tone, setTone] = useState<OfferTone>("cozy")

  async function launch(scenario: Scenario) {
    setActive(scenario)
    setOffer(null)
    setLoading(true)
    setMaxDiscount(scenario.merchant.rules.max_discount_percent)
    setGoal(scenario.merchant.rules.goal)
    setTone(scenario.merchant.rules.tone)
    await regenerate(scenario, scenario.merchant.rules)
  }

  async function regenerate(
    scenario: Scenario,
    rulesOverride?: Scenario["merchant"]["rules"]
  ) {
    setLoading(true)
    const merchant: Merchant = {
      ...scenario.merchant,
      rules: rulesOverride ?? {
        ...scenario.merchant.rules,
        max_discount_percent: maxDiscount,
        goal,
        tone,
      },
    }
    try {
      const res = await fetch("/api/generate-offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context: scenario.context, merchant }),
      })
      const data = (await res.json()) as GeneratedOffer
      setOffer(data)
    } catch {
      setOffer(null)
    } finally {
      setLoading(false)
    }
  }

  function openInWallet() {
    if (!active) return
    router.push(`/wallet?scenario=${active.id}`)
  }

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-slate-700 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-wider text-white/60">
          Judge demo orchestrator
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-tight">
          Welcome, Judges — control the scenario below.
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-white/80">
          Pick one of three scenarios. The on-server Gemini engine generates a
          live offer for the chosen context. Edit merchant rules and watch the
          AI re-generate within seconds.
        </p>

        <div className="mt-6 grid gap-3 rounded-2xl bg-white/10 p-4 text-xs text-white/80 md:grid-cols-2">
          <p className="font-bold uppercase tracking-wider text-white/60">
            GDPR data flow
          </p>
          <pre className="overflow-x-auto rounded-xl bg-black/40 p-3 font-mono text-[10px] text-emerald-300 md:col-span-2">
{`Device ── [context_hash only] ──► Server ── [offer JSON] ──► Device
   ▲                                               │
   └────  raw GPS never leaves the device  ────────┘`}
          </pre>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">
          Pick a scenario
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {SCENARIOS.map((s) => (
            <motion.button
              key={s.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => launch(s)}
              className={
                "rounded-3xl bg-white p-6 text-left shadow-md ring-1 ring-slate-100 transition " +
                (active?.id === s.id ? "ring-2 ring-violet-400" : "")
              }
            >
              <div
                className={`mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${s.accent} text-3xl text-white shadow-md`}
              >
                {s.emoji}
              </div>
              <p className="text-base font-black text-slate-900">{s.title}</p>
              <p className="mt-1 text-xs text-slate-500">{s.preview}</p>
              <p className="mt-4 text-sm font-semibold text-violet-600">
                {s.cta}
              </p>
            </motion.button>
          ))}
        </div>
      </div>

      {active && (
        <div className="grid gap-6 lg:grid-cols-[1fr,1fr]">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Live AI-generated offer
              </h3>
              {offer && (
                <button
                  type="button"
                  onClick={openInWallet}
                  className="rounded-full bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:brightness-110"
                >
                  Open in wallet →
                </button>
              )}
            </div>
            {loading || !offer ? (
              <OfferSkeleton />
            ) : (
              <OfferCard
                offer={offer}
                onClaim={openInWallet}
                onDismiss={() => setOffer(null)}
              />
            )}
          </div>

          <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Merchant rules · live editor
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Change a rule, regenerate, watch the AI re-write the offer.
              </p>
            </div>

            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Max discount</span>
                <span className="font-mono text-slate-900">
                  {maxDiscount}%
                </span>
              </label>
              <input
                type="range"
                min={10}
                max={25}
                step={1}
                value={maxDiscount}
                onChange={(e) => setMaxDiscount(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Merchant goal
              </label>
              <input
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="block w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Tone
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(["warm", "cozy", "fresh", "energetic"] as OfferTone[]).map(
                  (t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTone(t)}
                      className={
                        "rounded-2xl px-3 py-2 text-xs font-semibold capitalize transition " +
                        (tone === t
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200")
                      }
                    >
                      {t}
                    </button>
                  )
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                regenerate(active, {
                  ...active.merchant.rules,
                  max_discount_percent: maxDiscount,
                  goal,
                  tone,
                })
              }
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-violet-600 font-bold text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Re-generating…" : "Regenerate offer"}
            </button>

            {offer && (
              <div className="rounded-2xl bg-slate-50 p-4 text-xs text-slate-600">
                <p className="font-bold text-slate-700">Reasoning</p>
                <p className="mt-1 leading-relaxed">{offer.reasoning}</p>
              </div>
            )}

            <div className="rounded-2xl bg-slate-900 p-4 text-[11px] text-emerald-300">
              <p className="mb-1 font-bold uppercase tracking-wider text-white/60">
                Upstream payload (context_hash)
              </p>
              <pre className="overflow-x-auto whitespace-pre-wrap break-all font-mono">
                {active.context.context_hash}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
