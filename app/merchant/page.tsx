"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import StatsCard from "@/components/merchant/StatsCard"
import VolumeChart from "@/components/merchant/VolumeChart"
import OfferHistoryTable from "@/components/merchant/OfferHistoryTable"
import MerchantScan from "@/components/merchant/MerchantScan"
import PayoneLiveTicker from "@/components/merchant/PayoneLiveTicker"
import WhatIfPanel from "@/components/merchant/WhatIfPanel"
import type { OfferTone } from "@/lib/types"

const MERCHANT_ID = "M_MUELLER"

export default function MerchantPage() {
  const [stats, setStats] = useState({
    offers_sent_today: 0,
    claims_today: 0,
    redemptions_today: 0,
    acceptance_rate_pct: 0,
    revenue_eur_est: 0,
    live: false,
    message: "" as string | undefined,
  })

  const [maxDiscount, setMaxDiscount] = useState(20)
  const [goal, setGoal] = useState("")
  const [tone, setTone] = useState<OfferTone>("cozy")
  const [targetProduct, setTargetProduct] = useState("")
  const [validHours, setValidHours] = useState("")
  const [rulesSaved, setRulesSaved] = useState<string | null>(null)
  const [rulesLoading, setRulesLoading] = useState(true)

  const loadStats = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/merchant-stats?merchant_id=${MERCHANT_ID}`,
        { cache: "no-store" }
      )
      const j = (await res.json()) as typeof stats
      setStats({
        offers_sent_today: j.offers_sent_today ?? 0,
        claims_today: j.claims_today ?? 0,
        redemptions_today: j.redemptions_today ?? 0,
        acceptance_rate_pct: j.acceptance_rate_pct ?? 0,
        revenue_eur_est: j.revenue_eur_est ?? 0,
        live: j.live ?? false,
        message: j.message,
      })
    } catch {
      // keep zeros
    }
  }, [])

  const loadRules = useCallback(async () => {
    setRulesLoading(true)
    try {
      const res = await fetch(
        `/api/merchant-rules?merchant_id=${MERCHANT_ID}`,
        { cache: "no-store" }
      )
      const j = (await res.json()) as {
        max_discount_percent: number
        goal: string
        tone: OfferTone
        target_product: string
        valid_hours: string
      }
      setMaxDiscount(j.max_discount_percent ?? 20)
      setGoal(j.goal ?? "")
      setTone(j.tone ?? "cozy")
      setTargetProduct(j.target_product ?? "")
      setValidHours(j.valid_hours ?? "")
    } catch {
      // ignore
    } finally {
      setRulesLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadStats()
    void loadRules()
    const id = setInterval(() => void loadStats(), 15_000)
    return () => clearInterval(id)
  }, [loadStats, loadRules])

  async function saveRules() {
    setRulesSaved(null)
    try {
      const res = await fetch("/api/merchant-rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchant_id: MERCHANT_ID,
          max_discount_percent: maxDiscount,
          tone,
          goal,
          target_product: targetProduct,
          valid_hours: validHours,
        }),
      })
      if (!res.ok) {
        const e = (await res.json()) as { error?: string }
        setRulesSaved(e.error ?? "Save failed")
        return
      }
      setRulesSaved("Saved — next wallet offer uses these guardrails.")
      void loadStats()
    } catch {
      setRulesSaved("Network error")
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <header>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Merchant dashboard 🏪
            </p>
            <div className="mt-1 flex items-center gap-2.5">
              <h1 className="text-3xl font-black tracking-tight text-slate-900">
                Café Müller
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                {stats.live ? "Live data" : "Demo"}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Marktplatz 4, Stuttgart Old Town · cafe
            </p>
            {stats.message && (
              <p className="mt-2 text-xs text-amber-700">{stats.message}</p>
            )}
          </header>

          <div className="grid grid-cols-2 gap-4">
            <StatsCard
              label="Offers generated today"
              value={String(stats.offers_sent_today)}
              delta={stats.live ? "offer_logs" : "configure Supabase"}
              accent="blue"
            />
            <StatsCard
              label="Accept / redeem rate"
              value={`${stats.acceptance_rate_pct}%`}
              delta={`${stats.redemptions_today} redeemed · ${stats.claims_today} claimed`}
              accent="green"
            />
            <StatsCard
              label="Simulated cashback €"
              value={`€${stats.revenue_eur_est.toFixed(2)}`}
              delta="discount × heuristic"
              accent="amber"
            />
            <StatsCard
              label="Redemptions today"
              value={String(stats.redemptions_today)}
              delta="redemption_tokens"
              accent="violet"
            />
          </div>

          <VolumeChart />
          <PayoneLiveTicker />
          <OfferHistoryTable merchantId={MERCHANT_ID} />

          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Merchant rules · Café Müller
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Edit guardrails — persisted to Supabase when service role is
                  set. The AI reads these on every generation.
                </p>
              </div>
              <Link
                href="/demo"
                className="inline-flex h-9 items-center rounded-full bg-slate-900 px-3 text-xs font-semibold text-white hover:brightness-110"
              >
                Judge demo →
              </Link>
            </div>

            {rulesLoading ? (
              <p className="mt-4 text-sm text-slate-400">Loading rules…</p>
            ) : (
              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>Max discount</span>
                    <span className="font-mono text-slate-900">
                      {maxDiscount}%
                    </span>
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    step={1}
                    value={maxDiscount}
                    onChange={(e) => setMaxDiscount(Number(e.target.value))}
                    className="w-full accent-violet-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Goal
                  </label>
                  <input
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="block w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Target product
                  </label>
                  <input
                    value={targetProduct}
                    onChange={(e) => setTargetProduct(e.target.value)}
                    className="block w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Valid hours
                  </label>
                  <input
                    value={validHours}
                    onChange={(e) => setValidHours(e.target.value)}
                    className="block w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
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
                  onClick={() => void saveRules()}
                  className="flex h-11 w-full items-center justify-center rounded-2xl bg-emerald-600 text-sm font-bold text-white shadow-sm hover:brightness-110"
                >
                  Save rules
                </button>
                {rulesSaved && (
                  <p className="text-center text-xs text-slate-600">
                    {rulesSaved}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <WhatIfPanel />

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Counter view
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">
              Validate a customer&apos;s code
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Tip: open{" "}
              <Link
                href="/merchant/validate"
                className="font-semibold text-blue-600 hover:underline"
              >
                /merchant/validate
              </Link>{" "}
              on a second device for a clean POS view.
            </p>
          </div>
          <MerchantScan />
        </div>
      </div>
    </div>
  )
}
