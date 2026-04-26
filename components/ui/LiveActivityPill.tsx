"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

interface TxEvent {
  merchant_name: string
  merchant_emoji: string
  tx_count: number
}

export default function LiveActivityPill() {
  const [latest, setLatest] = useState<TxEvent | null>(null)
  const [visible, setVisible] = useState(false)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return
    const es = new EventSource("/api/payone-stream")

    es.addEventListener("open", () => setConnected(true))
    es.addEventListener("error", () => setConnected(false))

    es.onmessage = (e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data as string) as {
          type: string
          merchant_name?: string
          merchant_emoji?: string
          tx_count?: number
        }
        if (data.type !== "tx") return
        setLatest({
          merchant_name: data.merchant_name ?? "A local shop",
          merchant_emoji: data.merchant_emoji ?? "🏪",
          tx_count: data.tx_count ?? 1,
        })
        setVisible(true)
        // Auto-hide after 4 seconds
        const t = setTimeout(() => setVisible(false), 4000)
        return () => clearTimeout(t)
      } catch {
        // ignore
      }
    }

    return () => es.close()
  }, [])

  return (
    <AnimatePresence>
      {visible && latest && (
        <motion.div
          key={latest.merchant_name + Date.now()}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          className="fixed bottom-24 right-4 z-50 md:bottom-6"
        >
          <Link href="/mia" className="flex items-center gap-2.5 rounded-2xl bg-slate-900/95 px-4 py-2.5 shadow-2xl ring-1 ring-white/10 backdrop-blur transition hover:brightness-110">
            {/* Live dot */}
            <span className="relative flex h-2 w-2 shrink-0">
              <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${connected ? "bg-emerald-400" : "bg-slate-500"}`} />
              <span className={`relative inline-flex h-2 w-2 rounded-full ${connected ? "bg-emerald-400" : "bg-slate-500"}`} />
            </span>

            <span className="text-base">{latest.merchant_emoji}</span>

            <div className="leading-tight">
              <p className="text-[12px] font-bold text-white">
                {latest.merchant_name}
              </p>
              <p className="text-[10px] text-white/60">
                +{latest.tx_count} transaction{latest.tx_count !== 1 ? "s" : ""} · Payone
              </p>
            </div>

            <span className="ml-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-red-400">
              LIVE
            </span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
