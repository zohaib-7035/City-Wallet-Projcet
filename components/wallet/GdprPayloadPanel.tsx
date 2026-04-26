"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import type { ContextState } from "@/lib/types"

interface Props {
  context: ContextState
  /** When true, the latest offer was generated 100% on-device. */
  onDevice?: boolean
}

/** Parses the context_hash JSON string back into a display object. */
function parseHash(raw: string): {
  context_tags: string[]
  user_id: string
  city_zone: string
} {
  try {
    return JSON.parse(raw)
  } catch {
    return { context_tags: [], user_id: "ANON", city_zone: "unknown" }
  }
}

export default function GdprPayloadPanel({ context, onDevice = false }: Props) {
  const [open, setOpen] = useState(false)
  const hash = parseHash(context.context_hash)

  return (
    <div className="mt-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="flex items-center gap-2 text-xs font-bold text-emerald-800">
          <span aria-hidden>🔒</span>
          GDPR · What left your device?
          {onDevice && (
            <span className="rounded bg-emerald-200 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-emerald-900">
              ⚡ 0 bytes upstream
            </span>
          )}
        </span>
        <span className="text-[10px] font-semibold text-emerald-600">
          {open ? "Hide ▲" : "Show ▼"}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-3 space-y-3">
              <p className="text-[11px] text-emerald-700">
                {onDevice
                  ? "On-device mode: the AI ran inside your browser via WebGPU. Zero bytes left this device for offer generation."
                  : "Raw GPS, movement history and device signals stay on-device. Only this abstract intent payload reached the server:"}
              </p>

              {/* What WAS sent */}
              <div className="rounded-xl bg-white p-3 font-mono text-[10px] leading-relaxed text-slate-700 ring-1 ring-emerald-200">
                <p className="mb-1 text-[9px] font-bold uppercase tracking-widest text-emerald-600">
                  {onDevice ? "✅ What this session sent" : "✅ Sent upstream"}
                </p>
                {onDevice && (
                  <p className="mb-1 text-[10px] font-bold text-emerald-700">
                    (nothing — model ran on-device)
                  </p>
                )}
                <p>
                  <span className="text-slate-400">user_id: </span>
                  <span className="font-bold text-slate-800">
                    &quot;{hash.user_id}&quot;
                  </span>
                  <span className="ml-2 text-[9px] text-slate-400">
                    (rotated each session)
                  </span>
                </p>
                <p>
                  <span className="text-slate-400">city_zone: </span>
                  <span className="font-bold text-slate-800">
                    &quot;{hash.city_zone}&quot;
                  </span>
                </p>
                <p>
                  <span className="text-slate-400">context_tags: </span>
                  <span className="font-bold text-slate-800">
                    [{hash.context_tags.map((t) => `"${t}"`).join(", ")}]
                  </span>
                </p>
              </div>

              {/* What was NOT sent */}
              <div className="rounded-xl bg-white p-3 font-mono text-[10px] leading-relaxed text-slate-700 ring-1 ring-red-100">
                <p className="mb-1 text-[9px] font-bold uppercase tracking-widest text-red-500">
                  ❌ Never sent
                </p>
                <p className="text-slate-400 line-through">lat / lon</p>
                <p className="text-slate-400 line-through">
                  movement speed / pause count
                </p>
                <p className="text-slate-400 line-through">
                  device ID / personal profile
                </p>
                <p className="text-slate-400 line-through">
                  browsing history
                </p>
              </div>

              <p className="text-[10px] text-emerald-600">
                Compliant with GDPR Art. 25 (Privacy by Design) and Art. 22
                (automated decision explainability).
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
