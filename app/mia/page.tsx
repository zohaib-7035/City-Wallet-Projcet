import { Suspense } from "react"
import MiaController from "@/components/mia/MiaController"

export const metadata = {
  title: "Mia Live · City Wallet — autonomous simulation",
  description:
    "Watch the City Wallet system run itself. Mia walks through Stuttgart Old Town; offers fire in real time as she enters merchant geofences.",
}

function LoadingFallback() {
  return (
    <div className="flex h-64 items-center justify-center text-sm text-slate-500">
      Starting simulation…
    </div>
  )
}

export default function MiaPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-widest text-red-600">
              Live Simulation
            </span>
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900 md:text-4xl">
            Mia Live
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-600">
            Mia is walking through Stuttgart right now. The system detects
            when she enters a quiet-merchant geofence and fires an AI-generated
            offer in real time — no clicks, no templates, no pre-baked content.
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900 p-4 text-[11px] text-emerald-300 shadow-lg md:max-w-xs">
          <p className="mb-1.5 font-bold uppercase tracking-wide text-white/50">
            How it works
          </p>
          <p className="leading-relaxed">
            Every 750ms (at 2× speed) Mia moves ~24m. When she enters the 80m
            geofence of a quiet merchant the system calls{" "}
            <span className="font-mono text-white">/api/generate-offer-stream</span>{" "}
            with her exact context — weather, time, demand gap — and streams
            the offer card token-by-token.
          </p>
        </div>
      </div>

      {/* Simulation */}
      <Suspense fallback={<LoadingFallback />}>
        <MiaController />
      </Suspense>

      {/* Explanation footer */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          {
            icon: "🛰️",
            title: "Context Sensing",
            body: "Weather drifts as Mia walks — clouds roll in after 8 minutes, temp drops 1.5°C, humidity rises. The skyline above reacts in real time.",
          },
          {
            icon: "✨",
            title: "Generative Offer Engine",
            body: "Each geofence trigger fires a Gemini streaming call. The offer title, body, discount, and reasoning assemble token-by-token — you watch the AI think.",
          },
          {
            icon: "🔒",
            title: "Privacy by Design",
            body: "Only context_tags + anon user_id + city_zone reach the server. Mia's exact lat/lon never leaves the simulation. GDPR Article 25.",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100"
          >
            <div className="mb-2 grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-xl">
              {f.icon}
            </div>
            <p className="font-black text-slate-900">{f.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {f.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
