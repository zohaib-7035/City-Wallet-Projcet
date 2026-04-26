"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import RubricCard, { type RubricItem } from "@/components/pitch/RubricCard"

const RUBRIC: RubricItem[] = [
  {
    id: "context",
    criterion: "Real context in action",
    evidence:
      "Live OpenWeatherMap feed, time-of-day signal, simulated Payone demand density, Eventbrite event calendar — all merge into a composite state that triggers the generative pipeline. Context is configurable via cityConfig.json without touching code.",
    link: "/wallet",
    linkLabel: "See live context panel",
    status: "done",
  },
  {
    id: "genui",
    criterion: "3-second comprehension — GenUI offer card",
    evidence:
      "Discount badge anchored top-right. Merchant name + distance on the first line. Streaming token-by-token animation makes the AI assembly tangible. Framer Motion pop and spring transitions. Tested to render the key figures (% off, merchant, distance) within the first visible row.",
    link: "/wallet",
    linkLabel: "Open wallet",
    status: "done",
  },
  {
    id: "loop",
    criterion: "Full end-to-end loop closed",
    evidence:
      "Context detection → streaming GenUI offer → claim → dynamic QR / redemption token → simulated POS validation → merchant aggregate dashboard. Every step is wired — no mocks pretending to be magic.",
    link: "/demo",
    linkLabel: "Run the judge demo",
    status: "done",
  },
  {
    id: "merchant",
    criterion: "Merchant supply side",
    evidence:
      "Merchant sets max discount %, goal, tone, target product, and valid hours. AI handles creative execution within those guardrails. Dashboard shows offers sent, accept rate, redemptions, and revenue uplift — live or simulated via Payone SSE ticker.",
    link: "/merchant",
    linkLabel: "Open merchant dashboard",
    status: "done",
  },
  {
    id: "gdpr",
    criterion: "GDPR privacy by design",
    evidence:
      "Raw GPS never leaves the device. Only an abstract context_hash (context_tags + anon user_id + city_zone) is sent upstream. GDPR panel in wallet shows exactly what was and was not transmitted. Privacy consent flow blocks all context requests until accepted.",
    link: "/wallet",
    linkLabel: "See GDPR panel in wallet",
    status: "done",
  },
  {
    id: "slm",
    criterion: "On-device SLM (GDPR bonus)",
    evidence:
      "SmolLM2-360M runs entirely in the browser via WebGPU using @mlc-ai/web-llm. When active, zero bytes leave the device — confirmed by the GDPR panel showing 0 bytes upstream. Toggle between Cloud (Gemini) and On-device in the wallet.",
    link: "/wallet",
    linkLabel: "Toggle AI mode in wallet",
    status: "bonus",
  },
  {
    id: "streaming",
    criterion: "Streaming GenUI",
    evidence:
      "Offer card assembles token-by-token live from a Server-Sent Events stream. Shimmer skeletons fill in progressively. Title appears word by word, discount badge pops in last with a spring animation.",
    link: "/wallet",
    linkLabel: "Watch it stream",
    status: "bonus",
  },
  {
    id: "trail",
    criterion: "Stadt-Trail — multi-merchant journey",
    evidence:
      'AI builds Mia\'s next 15 minutes as a 3-step itinerary across different merchant categories. Map shows the walking route. Directly mirrors "make Mia\'s next 15 minutes count" from the challenge brief.',
    link: "/wallet",
    linkLabel: "Try Stadt-Trail in wallet",
    status: "bonus",
  },
  {
    id: "pwa",
    criterion: "Installable PWA + offline shell",
    evidence:
      "Full Web App Manifest, service worker with cache-first static assets and network-first HTML. Last /api/context response cached so the wallet renders offline. Chrome shows a real Install prompt.",
    status: "bonus",
  },
  {
    id: "whatif",
    criterion: "Merchant What-If simulator",
    evidence:
      "Counterfactual predictor on merchant dashboard: set discount %, demand gap, target hour, weather scenario — see predicted accept rate, expected redemptions/hr, revenue uplift, and break-even minutes. Generates a live AI offer preview.",
    link: "/merchant",
    linkLabel: "Open What-If panel",
    status: "bonus",
  },
  {
    id: "mia",
    criterion: "Mia Live — autonomous end-to-end simulation",
    evidence:
      "A synthetic Mia walks a real Stuttgart route autonomously. When she enters an 80m geofence around a quiet merchant the system fires a live Gemini streaming call and assembles the offer card token-by-token. Weather drifts, skyline reacts, counters tick. No human input required. This is the brief's protagonist materialized on a real map.",
    link: "/mia",
    linkLabel: "Watch Mia Live",
    status: "bonus",
  },
]

interface Counters {
  offers_generated: number
  redemptions: number
  on_device_sessions: number
  co2_saved_kg: number
  euro_in_local: number
  trails_completed: number
  as_of: string
}

function CounterBox({
  label,
  value,
  sub,
}: {
  label: string
  value: string | number
  sub?: string
}) {
  return (
    <div className="rounded-2xl bg-white/10 p-4 text-center backdrop-blur">
      <p className="text-2xl font-black text-white">{value}</p>
      <p className="text-[11px] font-semibold text-white/80">{label}</p>
      {sub && <p className="text-[10px] text-white/50">{sub}</p>}
    </div>
  )
}

export default function PitchPage() {
  const [counters, setCounters] = useState<Counters | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/live-counters", { cache: "no-store" })
        const data = (await res.json()) as Counters
        setCounters(data)
      } catch {
        // ignore
      }
    }
    void load()
    const t = setInterval(() => void load(), 15_000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 px-6 pb-16 pt-14">
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white/80 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Hacknation 2026 · DSV-Gruppe + MIT
          </span>
          <h1 className="mt-5 text-4xl font-black leading-tight tracking-tight text-white md:text-5xl">
            City Wallet
          </h1>
          <p className="mt-3 text-lg text-white/80">
            Hyperpersonalized offers for anyone, anywhere — AI-generated for
            this exact moment.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/wallet"
              className="inline-flex h-11 items-center rounded-2xl bg-white px-5 text-sm font-bold text-slate-900 shadow transition hover:brightness-110"
            >
              Open wallet
            </Link>
            <Link
              href="/demo"
              className="inline-flex h-11 items-center rounded-2xl border border-white/20 px-5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Judge demo
            </Link>
            <Link
              href="/merchant"
              className="inline-flex h-11 items-center rounded-2xl border border-white/20 px-5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Merchant dashboard
            </Link>
          </div>
        </div>

        {/* Live counters */}
        {counters && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mx-auto mt-10 grid max-w-4xl grid-cols-3 gap-3 md:grid-cols-6"
          >
            <CounterBox
              label="Offers generated"
              value={counters.offers_generated}
              sub="today"
            />
            <CounterBox
              label="Redemptions"
              value={counters.redemptions}
              sub="today"
            />
            <CounterBox
              label="On-device sessions"
              value={counters.on_device_sessions}
              sub="WebGPU"
            />
            <CounterBox
              label="CO₂ saved"
              value={`${counters.co2_saved_kg}kg`}
              sub="vs. driving"
            />
            <CounterBox
              label="In local economy"
              value={`€${counters.euro_in_local}`}
              sub="kept local"
            />
            <CounterBox
              label="Stadt-Trails"
              value={counters.trails_completed}
              sub="completed"
            />
          </motion.div>
        )}
      </section>

      {/* Rubric scorecard */}
      <section className="mx-auto max-w-4xl px-4 py-12">
        <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          Challenge rubric — self-assessment
        </h2>
        <p className="mb-6 text-sm text-slate-600">
          Every required criterion is implemented and live. Bonus items go
          beyond the brief.
        </p>

        <div className="space-y-3">
          {RUBRIC.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
            >
              <RubricCard item={item} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Tech stack strip */}
      <section className="border-t border-slate-200 bg-white px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
            Technology stack
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              "Next.js 15",
              "Gemini 1.5 Flash",
              "@mlc-ai/web-llm",
              "WebGPU (on-device SLM)",
              "Server-Sent Events",
              "Framer Motion",
              "OpenWeatherMap",
              "Eventbrite API",
              "Google Maps",
              "Supabase",
              "Payone SSE (sim)",
              "Web Notifications API",
              "PWA / Service Worker",
              "Wero / Sparkasse cashback",
              "GDPR Article 25",
            ].map((t) => (
              <span
                key={t}
                className="rounded-full bg-slate-100 px-3 py-1 text-[12px] font-medium text-slate-700"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* GDPR data flow diagram */}
      <section className="bg-slate-900 px-4 py-10">
        <div className="mx-auto max-w-4xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-white/50">
            Privacy data flow
          </p>
          <pre className="overflow-x-auto rounded-2xl bg-black/40 p-5 font-mono text-[11px] leading-relaxed text-emerald-300">
{`Device ──[context_hash only]──► Server ──[offer JSON]──► Device
  │                                                          │
  │  GPS stays on device          Raw lat/lon: ✗ never sent │
  │  Movement speed: ✗ never sent                           │
  └── On-device SLM mode → 0 bytes upstream ────────────────┘

What IS sent: context_tags, anon user_id, city_zone
What is NOT: lat/lon, movement speed, device ID, browsing history`}
          </pre>
        </div>
      </section>

      {/* DSV brand footer */}
      <footer className="border-t border-slate-200 bg-white px-4 py-8">
        <div className="mx-auto max-w-4xl flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-black text-slate-900">
              City Wallet · Stuttgart
            </p>
            <p className="text-xs text-slate-500">
              Built for DSV-Gruppe + MIT Club of Germany · Hacknation 2026
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
            <span>Gemini AI</span>
            <span>·</span>
            <span>GDPR Article 25</span>
            <span>·</span>
            <span>Sparkassen Financial Group</span>
            <span>·</span>
            <span>Open source stack</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
