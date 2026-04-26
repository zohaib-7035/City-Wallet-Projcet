"use client"

import { motion } from "framer-motion"
import type { MiaPosition, SimOffer } from "@/lib/miaSim"
import { simTimeData } from "@/lib/miaSim"
import { SIM_START_HOUR } from "@/lib/miaPath"

export type SimSpeed = 1 | 2 | 4

interface Props {
  pos: MiaPosition
  firedOffers: SimOffer[]
  speed: SimSpeed
  running: boolean
  onSpeedChange: (s: SimSpeed) => void
  onPause: () => void
  onResume: () => void
  onRestart: () => void
}

function fmtClock(simMinute: number): string {
  const t = simTimeData(simMinute)
  return t.formatted.split(" ")[1] // "HH:MM"
}

function totalSaved(offers: SimOffer[]): number {
  // €8.50 avg basket × 15% avg discount per fired offer
  return Math.round(offers.length * 8.5 * 0.15 * 100) / 100
}

export default function MiaHUD({
  pos,
  firedOffers,
  speed,
  running,
  onSpeedChange,
  onPause,
  onResume,
  onRestart,
}: Props) {
  const startClock = `${String(SIM_START_HOUR).padStart(2, "0")}:00`
  const nowClock = fmtClock(pos.simMinute)
  const saved = totalSaved(firedOffers)

  return (
    <div className="rounded-2xl bg-slate-900 px-4 py-3 shadow-xl ring-1 ring-white/10">
      <div className="flex flex-wrap items-center gap-3">
        {/* Identity */}
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500 text-sm font-black text-white shadow-lg ring-2 ring-white/20">
            M
          </span>
          <div className="leading-tight">
            <p className="text-[11px] font-bold text-white">Mia · Stuttgart Old Town</p>
            <p className="text-[10px] text-white/50">Tuesday lunch break simulation</p>
          </div>
        </div>

        {/* Divider */}
        <div className="hidden h-8 w-px bg-white/10 md:block" />

        {/* Sim clock */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-white/40">
            {startClock}
          </span>
          <span className="text-[10px] text-white/30">→</span>
          <motion.span
            key={nowClock}
            initial={{ opacity: 0.5, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-mono text-sm font-black text-white"
          >
            {nowClock}
          </motion.span>
        </div>

        <div className="hidden h-8 w-px bg-white/10 md:block" />

        {/* Live counters */}
        <div className="flex gap-4">
          <div className="text-center">
            <motion.p
              key={firedOffers.length}
              initial={{ scale: 1.3, color: "#a78bfa" }}
              animate={{ scale: 1, color: "#ffffff" }}
              transition={{ duration: 0.3 }}
              className="text-base font-black text-white"
            >
              {firedOffers.length}
            </motion.p>
            <p className="text-[9px] uppercase tracking-wide text-white/40">
              Offers fired
            </p>
          </div>
          <div className="text-center">
            <p className="text-base font-black text-white">
              {Math.round(pos.metersWalked)}m
            </p>
            <p className="text-[9px] uppercase tracking-wide text-white/40">
              Walked
            </p>
          </div>
          <div className="text-center">
            <motion.p
              key={saved}
              initial={{ color: "#34d399" }}
              animate={{ color: "#ffffff" }}
              transition={{ duration: 0.4 }}
              className="text-base font-black text-white"
            >
              €{saved.toFixed(2)}
            </motion.p>
            <p className="text-[9px] uppercase tracking-wide text-white/40">
              Sim saved
            </p>
          </div>
        </div>

        {/* Right: controls */}
        <div className="ml-auto flex items-center gap-2">
          {/* Location label */}
          <span className="hidden rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/70 md:inline">
            {pos.label}
          </span>

          {/* Speed pills */}
          <div className="flex rounded-xl bg-white/5 p-0.5">
            {([1, 2, 4] as SimSpeed[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSpeedChange(s)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  speed === s
                    ? "bg-white text-slate-900"
                    : "text-white/60 hover:text-white"
                }`}
              >
                {s}×
              </button>
            ))}
          </div>

          {/* Pause / Resume */}
          <button
            type="button"
            onClick={running ? onPause : onResume}
            className="rounded-xl bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/20"
          >
            {running ? "Pause" : "Resume"}
          </button>

          {/* Restart */}
          <button
            type="button"
            onClick={onRestart}
            className="rounded-xl bg-violet-600/80 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-violet-600"
          >
            Restart
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500"
          animate={{
            width: `${Math.min((pos.simMinute / 15) * 100, 100)}%`,
          }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[9px] text-white/30">
        <span>Schlossplatz</span>
        <span>Wilhelmsplatz</span>
      </div>
    </div>
  )
}
