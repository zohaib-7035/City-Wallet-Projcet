"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import LiveActivityPill from "@/components/ui/LiveActivityPill"

const features = [
  {
    icon: "🧠",
    title: "On-Device AI",
    desc: "Phi-3 / SmolLM2 runs in your browser via WebGPU. Zero raw data leaves your device — GDPR by design.",
  },
  {
    icon: "🌦️",
    title: "Real-Time Context",
    desc: "Live weather, time-of-day, Payone transaction density, and city events merge into a single composite trigger.",
  },
  {
    icon: "🪄",
    title: "Streaming GenUI",
    desc: "Offers assemble token-by-token, live. The card types itself out — title first, body next, discount badge last.",
  },
  {
    icon: "🚶‍♀️",
    title: "Stadt-Trail",
    desc: "Not one offer — a 15-minute, 3-stop itinerary generated for this exact moment and your exact location.",
  },
  {
    icon: "🏪",
    title: "Merchant Supply Side",
    desc: "Merchants set a simple rule. The AI writes the offer. Payone SSE shows live transaction density in real time.",
  },
  {
    icon: "🔐",
    title: "End-to-End Redemption",
    desc: "Dynamic token → QR scan → validated in real time. Full consumer + merchant loop, no stubs.",
  },
]

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-6 py-28 text-center text-white">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/10 blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 flex flex-col items-center gap-6"
        >
          {/* Badge */}
          <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-indigo-300">
            DSV-Gruppe · MIT Hacknation Challenge
          </span>

          <h1 className="max-w-3xl text-5xl font-black leading-tight tracking-tight md:text-6xl">
            City Wallet
            <span className="block bg-gradient-to-r from-indigo-400 to-fuchsia-400 bg-clip-text text-transparent">
              Hyperpersonalized offers,
            </span>
            <span className="block text-white/90">anywhere, right now.</span>
          </h1>

          <p className="max-w-xl text-lg text-white/60">
            AI-powered offers generated for this exact moment — not a coupon app. Built for
            Mia&apos;s next 15 minutes.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/wallet"
              className="rounded-2xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110"
            >
              Open Wallet →
            </Link>

            <Link
              href="/mia"
              className="group flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10"
            >
              {/* Pulsing live dot */}
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
              </span>
              Watch Mia Live
            </Link>

            <Link
              href="/pitch"
              className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-bold text-white/70 backdrop-blur transition hover:bg-white/10 hover:text-white"
            >
              Judge Scorecard
            </Link>
          </div>
        </motion.div>
      </section>

      {/* "Meet Mia" narrative strip */}
      <section className="border-b border-slate-100 bg-white px-6 py-14">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-indigo-500">
            The problem we solve
          </p>
          <h2 className="mb-5 text-3xl font-black text-slate-900">
            Meet Mia
          </h2>
          <p className="text-lg leading-relaxed text-slate-600">
            Mia is 28, walking through Stuttgart&apos;s old town on a Tuesday lunch break — twelve minutes
            to spare, slightly cold, phone in hand. Eighty metres away there&apos;s a café that has been
            quiet all morning and has just brewed a fresh batch. The gap between that person and that
            perfect offer has never been closed.{" "}
            <strong className="text-slate-900">Until now.</strong>
          </p>
        </div>
      </section>

      {/* Feature grid */}
      <section className="bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <p className="mb-3 text-center text-xs font-bold uppercase tracking-widest text-indigo-500">
            What we built
          </p>
          <h2 className="mb-10 text-center text-3xl font-black text-slate-900">
            Three modules. One living wallet.
          </h2>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-3 text-3xl">{f.icon}</div>
                <h3 className="mb-1.5 text-base font-bold text-slate-900">{f.title}</h3>
                <p className="text-sm leading-relaxed text-slate-500">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick nav strip */}
      <section className="border-t border-slate-100 bg-white px-6 py-12">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-3">
          {[
            { href: "/wallet", label: "Consumer Wallet", emoji: "👛" },
            { href: "/merchant", label: "Merchant Dashboard", emoji: "📊" },
            { href: "/merchant/validate", label: "Scan & Redeem", emoji: "✅" },
            { href: "/mia", label: "Mia Live Sim", emoji: "🗺️" },
            { href: "/demo", label: "Demo Director", emoji: "🎬" },
            { href: "/pitch", label: "Judge Scorecard", emoji: "🏆" },
          ].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <span>{l.emoji}</span>
              {l.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-slate-900 px-6 py-8 text-center text-xs text-white/40">
        <p>
          City Wallet · Built for{" "}
          <span className="text-white/60">DSV-Gruppe + MIT Club of Germany Hacknation</span>
        </p>
        <p className="mt-1">
          Powered by Gemini 1.5 Flash · WebLLM on-device · Payone SSE · OpenWeatherMap
        </p>
      </footer>
      <LiveActivityPill />
    </div>
  )
}
