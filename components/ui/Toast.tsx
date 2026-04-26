"use client"

import { useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"

interface Props {
  message: string
  sub?: string
  open: boolean
  onClose: () => void
  durationMs?: number
}

export default function Toast({
  message,
  sub,
  open,
  onClose,
  durationMs = 4500,
}: Props) {
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => onClose(), durationMs)
    return () => clearTimeout(t)
  }, [open, onClose, durationMs])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: 48, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="pointer-events-auto fixed bottom-24 left-4 right-4 z-50 md:bottom-8 md:left-auto md:right-8 md:max-w-sm"
        >
          <div
            className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-2xl ring-1 ring-black/5"
            role="status"
            aria-live="polite"
          >
            <p className="text-sm font-bold text-slate-900">{message}</p>
            {sub && (
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                {sub}
              </p>
            )}
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-amber-700">
              Wero · simulation only
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
