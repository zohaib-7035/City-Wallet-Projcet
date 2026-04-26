"use client"

import { motion } from "framer-motion"

interface Props {
  discountPercent: number
  merchantName: string
  tokenId: string
  /** Estimated EUR saving from the discount (simple heuristic: discount × €0.50 avg spend) */
  savingEur?: number
}

/** Randomly seeded but deterministic IBAN-like stub for the demo. */
function stubIban(seed: string): string {
  const hex = seed.replace(/[^0-9a-fA-F]/g, "").slice(0, 12).padEnd(12, "4")
  return `DE89 3704 0044 ${hex.slice(0, 4)} ${hex.slice(4, 8)} ${hex.slice(8, 12)}`
}

const WERO_GRADIENT =
  "bg-gradient-to-br from-[#1b1b3a] via-[#192a56] to-[#0a3d62]"

export default function WeroCard({
  discountPercent,
  merchantName,
  tokenId,
  savingEur,
}: Props) {
  const iban = stubIban(tokenId)
  const saving = savingEur ?? +(discountPercent * 0.48).toFixed(2)
  const now = new Date().toLocaleTimeString("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className={`overflow-hidden rounded-3xl ${WERO_GRADIENT} p-6 text-white shadow-2xl`}
    >
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-xl shadow-inner">
            💳
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">
              Powered by
            </p>
            <p className="text-sm font-black tracking-tight text-white">
              Wero · Sparkasse
            </p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/40">
          ✓ Confirmed
        </span>
      </div>

      {/* Big saving amount */}
      <div className="mt-6 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-white/50">
          Cashback credited
        </p>
        <motion.p
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 260, damping: 18 }}
          className="mt-1 text-5xl font-black tabular-nums text-emerald-300"
        >
          +€{saving.toFixed(2)}
        </motion.p>
        <p className="mt-1 text-xs text-white/60">
          {discountPercent}% off at {merchantName}
        </p>
      </div>

      {/* IBAN pill */}
      <div className="mt-5 rounded-2xl bg-white/8 px-4 py-3">
        <p className="text-[9px] font-bold uppercase tracking-widest text-white/40">
          Credited to Sparkasse account
        </p>
        <p className="mt-0.5 font-mono text-[13px] font-bold tracking-wider text-white/90">
          {iban}
        </p>
      </div>

      {/* Transaction footer */}
      <div className="mt-4 flex items-center justify-between text-[10px] text-white/40">
        <span>SEPA Instant · Payone rail</span>
        <span>{now}</span>
      </div>
      <p className="mt-3 text-center text-[10px] italic text-white/30">
        Simulated Wero / Payone cashback — demo purposes only
      </p>
    </motion.div>
  )
}
