"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"

interface Step {
  id: string
  caption: string
  captionDE: string
  url: string
  durationMs: number
}

const STEPS: Step[] = [
  {
    id: "privacy",
    caption: "Mia opens City Wallet for the first time. A clear GDPR consent screen explains exactly what leaves her device.",
    captionDE: "Mia öffnet City Wallet zum ersten Mal. Ein klares DSGVO-Einwilligungsformular erklärt, was ihr Gerät verlässt.",
    url: "/wallet",
    durationMs: 5000,
  },
  {
    id: "context",
    caption: "The Context Sensing Layer detects: 11°C · overcast · Tuesday 13:30 · Café Müller 80m away and quiet.",
    captionDE: "Der Kontexterkennungs-Layer erkennt: 11°C · bewölkt · Dienstag 13:30 · Café Müller 80m entfernt und ruhig.",
    url: "/wallet?scenario=cold_rain_cafe",
    durationMs: 5000,
  },
  {
    id: "streaming",
    caption: "The Generative Offer Engine streams an AI-written offer in real time — title, body, and discount badge assemble live.",
    captionDE: "Die Generative Angebots-Engine streamt ein KI-geschriebenes Angebot in Echtzeit — Titel, Text und Rabatt-Badge erscheinen live.",
    url: "/demo",
    durationMs: 7000,
  },
  {
    id: "trail",
    caption: "Mia taps 'Show me a 15-min Stadt-Trail'. The AI builds a 3-stop journey: Café Müller → Buchhandlung → Bäckerei.",
    captionDE: "Mia tippt auf 'Zeig mir einen 15-Min-Stadtpfad'. Die KI erstellt eine 3-Stopp-Route: Café Müller → Buchhandlung → Bäckerei.",
    url: "/wallet",
    durationMs: 5000,
  },
  {
    id: "checkout",
    caption: "Mia claims the first stop. A single-use QR token is generated and validated at the POS in under a second.",
    captionDE: "Mia löst den ersten Stop ein. Ein Einwegtoken wird generiert und am POS in unter einer Sekunde validiert.",
    url: "/wallet",
    durationMs: 5000,
  },
  {
    id: "wero",
    caption: "After redemption: Wero/Sparkasse cashback confirmation arrives instantly. €1.60 credited to her IBAN.",
    captionDE: "Nach der Einlösung: Wero/Sparkasse-Cashback-Bestätigung kommt sofort. 1,60 € werden ihrer IBAN gutgeschrieben.",
    url: "/wallet",
    durationMs: 5000,
  },
  {
    id: "merchant",
    caption: "The merchant dashboard updates live: accept rate, redemptions, revenue uplift, Payone SSE ticker.",
    captionDE: "Das Händler-Dashboard aktualisiert sich live: Akzeptanzrate, Einlösungen, Umsatzsteigerung, Payone SSE-Ticker.",
    url: "/merchant",
    durationMs: 6000,
  },
  {
    id: "whatif",
    caption: "Café Müller uses the What-If Simulator: drag the discount slider, watch the predicted accept rate update instantly.",
    captionDE: "Café Müller nutzt den What-If-Simulator: Schieberegler für Rabatt ziehen, vorhergesagte Akzeptanzrate sofort sehen.",
    url: "/merchant",
    durationMs: 5000,
  },
  {
    id: "ondevice",
    caption: "Back in the wallet: toggle to On-device AI. SmolLM2-360M runs in Chrome via WebGPU. Zero bytes upstream.",
    captionDE: "Zurück in der Wallet: Wechsel zu On-Device-KI. SmolLM2-360M läuft in Chrome via WebGPU. Null Bytes upstream.",
    url: "/wallet",
    durationMs: 6000,
  },
  {
    id: "pitch",
    caption: "The /pitch page shows the full rubric self-scorecard, live counters, tech stack, and the GDPR data-flow diagram.",
    captionDE: "Die /pitch-Seite zeigt das vollständige Rubrik-Selbst-Scorecard, Live-Zähler, Tech-Stack und das DSGVO-Datenfluss-Diagramm.",
    url: "/pitch",
    durationMs: 6000,
  },
  {
    id: "mia-live",
    caption: "Mia Live: the entire system runs itself. Mia walks Stuttgart, geofences trigger, AI offers stream in — no clicks needed. This is the brief's protagonist, autonomous, on a real map.",
    captionDE: "Mia Live: Das gesamte System läuft sich selbst. Mia geht durch Stuttgart, Geofences lösen aus, KI-Angebote streamen ein — keine Klicks nötig.",
    url: "/mia",
    durationMs: 18000,
  },
]

interface Props {
  lang?: "en" | "de"
}

export default function AutoPilot({ lang = "en" }: Props) {
  const router = useRouter()
  const [running, setRunning] = useState(false)
  const [stepIdx, setStepIdx] = useState(0)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stop = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (progressRef.current) clearInterval(progressRef.current)
    setRunning(false)
    setProgress(0)
  }, [])

  const advanceStep = useCallback(
    (idx: number) => {
      if (idx >= STEPS.length) {
        stop()
        setStepIdx(0)
        return
      }
      const step = STEPS[idx]
      setStepIdx(idx)
      setProgress(0)
      router.push(step.url)

      // Progress bar
      const startTs = Date.now()
      progressRef.current = setInterval(() => {
        const elapsed = Date.now() - startTs
        setProgress(Math.min(elapsed / step.durationMs, 1))
      }, 80)

      timerRef.current = setTimeout(() => {
        if (progressRef.current) clearInterval(progressRef.current)
        setProgress(1)
        advanceStep(idx + 1)
      }, step.durationMs)
    },
    [router, stop]
  )

  function start() {
    setRunning(true)
    advanceStep(0)
  }

  useEffect(() => {
    return () => stop()
  }, [stop])

  const currentStep = STEPS[stepIdx]
  const caption =
    lang === "de" ? currentStep.captionDE : currentStep.caption

  return (
    <div className="space-y-4">
      {/* Control row */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-slate-800 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </div>
        <p className="text-sm font-bold text-white">
          Demo Director
        </p>
        <span className="ml-auto flex items-center gap-2">
          <span className="text-[11px] font-semibold text-white/50">
            Step {stepIdx + 1} / {STEPS.length}
          </span>
          {running ? (
            <button
              type="button"
              onClick={stop}
              className="rounded-xl bg-red-500/20 px-3 py-1.5 text-[12px] font-bold text-red-300 transition hover:bg-red-500/30"
            >
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={start}
              className="rounded-xl bg-emerald-500/20 px-3 py-1.5 text-[12px] font-bold text-emerald-300 transition hover:bg-emerald-500/30"
            >
              Start auto-pilot
            </button>
          )}
        </span>
      </div>

      {/* Timeline strip */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {STEPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              if (!running) {
                setStepIdx(i)
                router.push(s.url)
              }
            }}
            className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
              i === stepIdx
                ? "bg-violet-600 text-white"
                : i < stepIdx
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-100 text-slate-500 hover:bg-slate-200"
            }`}
          >
            {i + 1}. {s.id}
          </button>
        ))}
      </div>

      {/* Caption overlay (pinned bottom when running) */}
      <AnimatePresence mode="wait">
        {running && (
          <motion.div
            key={currentStep.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl bg-slate-900 p-5 shadow-xl ring-1 ring-white/10"
          >
            <div className="mb-3 flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                Recording step {stepIdx + 1} · {currentStep.id}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-white">{caption}</p>

            {/* Progress bar */}
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-violet-500"
                style={{ width: `${Math.round(progress * 100)}%` }}
                transition={{ duration: 0.08 }}
              />
            </div>
            <p className="mt-1 text-right text-[10px] text-white/40">
              {Math.round(
                (currentStep.durationMs * (1 - progress)) / 1000
              )}
              s remaining
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step list when not running */}
      {!running && (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            10-step script — click any step to jump there
          </p>
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setStepIdx(i)
                router.push(s.url)
              }}
              className={`flex w-full gap-3 rounded-2xl p-3 text-left transition hover:bg-slate-50 ${
                i === stepIdx ? "ring-1 ring-violet-300 bg-violet-50" : "bg-white ring-1 ring-slate-100"
              }`}
            >
              <span
                className={`shrink-0 flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-black ${
                  i === stepIdx
                    ? "bg-violet-600 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {i + 1}
              </span>
              <div>
                <p className="text-[12px] font-bold text-slate-800 capitalize">
                  {s.id.replace(/_/g, " ")}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                  {lang === "de" ? s.captionDE : s.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
