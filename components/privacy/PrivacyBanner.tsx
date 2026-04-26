"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { requestNotificationPermission } from "@/lib/pushNotification"

const STORAGE_KEY = "cwallet_privacy_v1"

interface Props {
  onAccept: () => void
}

export default function PrivacyBanner({ onAccept }: Props) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return
    if (window.localStorage.getItem(STORAGE_KEY) === "1") {
      setShow(false)
    } else {
      setShow(true)
    }
  }, [])

  if (!show) return null

  function accept() {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, "1")
    }
    setShow(false)
    // Request notification permission alongside consent — same gesture
    void requestNotificationPermission()
    onAccept()
  }

  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm"
      />
      <motion.div
        key="sheet"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", stiffness: 240, damping: 26 }}
        className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl bg-white p-6 shadow-2xl md:mx-auto md:max-w-lg md:rounded-3xl md:bottom-6 md:left-6 md:right-6"
      >
        <div className="flex items-start justify-between">
          <h2 className="text-xl font-black text-slate-900">
            🔒 Privacy First
          </h2>
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            GDPR Art. 25
          </span>
        </div>

        <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
          <li className="flex items-start gap-2.5">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
              ✓
            </span>
            Location is processed locally — never sent to our servers.
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
              ✓
            </span>
            Only abstract signals (like &quot;browsing near a café&quot;) ever
            go upstream.
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
              ✓
            </span>
            No personal profiles. No tracking. GDPR Article 25 compliant.
          </li>
        </ul>

        <div className="mt-5 flex items-center gap-3">
          <Link
            href="/privacy"
            className="flex h-12 flex-1 items-center justify-center rounded-2xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Learn more
          </Link>
          <button
            type="button"
            onClick={accept}
            className="flex h-12 flex-[1.4] items-center justify-center rounded-2xl bg-emerald-600 px-4 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
          >
            Got it, continue →
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
