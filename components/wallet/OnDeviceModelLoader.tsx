"use client"

import { motion, AnimatePresence } from "framer-motion"

interface Props {
  visible: boolean
  progress: number
  text: string
  ready: boolean
}

export default function OnDeviceModelLoader({
  visible,
  progress,
  text,
  ready,
}: Props) {
  if (!visible) return null

  const pct = Math.max(0, Math.min(100, Math.round(progress * 100)))

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span aria-hidden>🧠</span>
            <p className="text-xs font-bold text-emerald-900">
              {ready
                ? "On-device model ready"
                : "Loading on-device model (one-time)"}
            </p>
          </div>
          <span className="font-mono text-[11px] font-bold text-emerald-700">
            {ready ? "100%" : `${pct}%`}
          </span>
        </div>

        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-emerald-100">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${ready ? 100 : pct}%` }}
            transition={{ duration: 0.25 }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600"
          />
        </div>

        <p className="mt-1.5 truncate text-[10px] text-emerald-700">
          {ready
            ? "Cached in your browser — future runs are instant. Nothing left your device."
            : text}
        </p>
      </motion.div>
    </AnimatePresence>
  )
}
