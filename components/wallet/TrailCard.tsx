"use client"

import { motion } from "framer-motion"
import type { CityTrail, TrailStop } from "@/lib/trailGenerator"

interface Props {
  trail: CityTrail
  onClaimStop: (stop: TrailStop) => void
  onDismiss: () => void
  /** Switch back to single-offer mode. */
  onUseSingle?: () => void
}

const CATEGORY_TINT: Record<string, string> = {
  cafe: "from-amber-500 to-orange-500",
  bakery: "from-orange-400 to-red-400",
  restaurant: "from-rose-500 to-pink-500",
  bookshop: "from-emerald-400 to-teal-500",
  pharmacy: "from-sky-400 to-cyan-500",
  retail: "from-violet-500 to-fuchsia-500",
}

function StopRow({
  stop,
  index,
  isLast,
  onClaim,
}: {
  stop: TrailStop
  index: number
  isLast: boolean
  onClaim: () => void
}) {
  const tint = CATEGORY_TINT[stop.category] ?? "from-slate-400 to-slate-500"

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.08 * index }}
      className="relative pl-12"
    >
      {/* Step circle */}
      <div
        className={`absolute left-2 top-1 grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br text-sm font-black text-white shadow-md ${tint}`}
      >
        {index + 1}
      </div>

      {/* Vertical connector line */}
      {!isLast && (
        <div className="absolute left-[1.4rem] top-9 h-full w-[2px] bg-gradient-to-b from-slate-300 to-transparent" />
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="font-mono font-bold text-slate-700">
                +{stop.step_offset_minutes} min
              </span>
              <span className="text-slate-300">·</span>
              <span>{stop.distance_meters}m away</span>
              {index > 0 && (
                <>
                  <span className="text-slate-300">·</span>
                  <span>🚶 {stop.walk_minutes} min walk</span>
                </>
              )}
            </div>
            <h3 className="mt-1 flex items-center gap-1.5 text-sm font-bold leading-tight text-slate-900">
              <span aria-hidden>{stop.merchant_emoji}</span>
              {stop.micro_offer_title}
            </h3>
            <p className="mt-1 text-[11px] leading-snug text-slate-500">
              {stop.micro_offer_text}
            </p>
          </div>

          <span className="shrink-0 rounded-xl bg-[#e63946] px-2 py-1 text-center text-xs font-black text-white shadow">
            {stop.discount_percent}%<br />
            <span className="text-[8px] font-bold tracking-widest">OFF</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onClaim}
          className="mt-2.5 flex h-9 w-full items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white transition hover:brightness-110"
        >
          Claim stop {index + 1} →
        </button>
      </div>
    </motion.div>
  )
}

export default function TrailCard({
  trail,
  onClaimStop,
  onDismiss,
  onUseSingle,
}: Props) {
  return (
    <motion.div
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mx-auto w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 p-5 text-white">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest">
            🚶 Stadt-Trail · {trail.total_minutes} min
          </span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss trail"
            className="rounded-full p-1 text-white/80 hover:bg-white/10"
          >
            ✕
          </button>
        </div>
        <h2 className="mt-2 text-2xl font-black leading-tight">
          Your next 15 minutes
        </h2>
        <p className="mt-1 text-xs text-white/90">{trail.narrative}</p>
        <div className="mt-3 flex items-center gap-3 text-[11px]">
          <span className="rounded-full bg-white/15 px-2 py-1 font-semibold">
            {trail.stops.length} stops
          </span>
          <span className="rounded-full bg-white/15 px-2 py-1 font-semibold">
            est. save €{trail.total_savings_eur.toFixed(2)}
          </span>
          <span className="ml-auto rounded bg-white/20 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-widest">
            GenUI
          </span>
        </div>
      </div>

      {/* Stops */}
      <div className="space-y-4 p-5">
        {trail.stops.map((s, i) => (
          <StopRow
            key={s.merchant_id}
            stop={s}
            index={i}
            isLast={i === trail.stops.length - 1}
            onClaim={() => onClaimStop(s)}
          />
        ))}
      </div>

      {/* Footer */}
      {onUseSingle && (
        <div className="border-t border-slate-100 px-5 py-3 text-center">
          <button
            type="button"
            onClick={onUseSingle}
            className="text-[11px] font-semibold text-slate-500 hover:text-slate-700"
          >
            ← Show me a single offer instead
          </button>
        </div>
      )}
    </motion.div>
  )
}
