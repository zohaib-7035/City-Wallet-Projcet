"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

interface TxEvent {
  id: number
  merchant_name: string
  merchant_emoji: string
  tx_count: number
  ts: number
}

const MAX_EVENTS = 6

export default function PayoneLiveTicker() {
  const [events, setEvents] = useState<TxEvent[]>([])
  const [connected, setConnected] = useState(false)
  const idRef = useRef(0)

  useEffect(() => {
    const es = new EventSource("/api/payone-stream")

    es.onopen = () => setConnected(true)

    es.onmessage = (e) => {
      try {
        const d = JSON.parse(e.data as string) as {
          type: string
          merchant_name?: string
          merchant_emoji?: string
          tx_count?: number
          ts?: number
        }
        if (d.type !== "tx") return
        idRef.current += 1
        const ev: TxEvent = {
          id: idRef.current,
          merchant_name: d.merchant_name ?? "Merchant",
          merchant_emoji: d.merchant_emoji ?? "🏪",
          tx_count: d.tx_count ?? 1,
          ts: d.ts ?? Date.now(),
        }
        setEvents((prev) => [ev, ...prev].slice(0, MAX_EVENTS))
      } catch {
        // ignore parse error
      }
    }

    es.onerror = () => setConnected(false)

    return () => es.close()
  }, [])

  const fmt = (ts: number) =>
    new Date(ts).toLocaleTimeString("de-DE", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              Payone live feed
            </h3>
            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-amber-700 ring-1 ring-amber-200">
              SIM
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real-time simulated transaction stream from nearby merchants
          </p>
        </div>
        <span
          className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
            connected
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-500"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              connected
                ? "animate-ping bg-emerald-500"
                : "bg-slate-400"
            }`}
          />
          {connected ? "SSE · LIVE" : "Connecting…"}
        </span>
      </div>

      <ul className="divide-y divide-slate-50 px-5">
        <AnimatePresence initial={false}>
          {events.length === 0 && (
            <li className="py-4 text-center text-xs text-slate-400">
              Waiting for next transaction…
            </li>
          )}
          {events.map((ev) => (
            <motion.li
              key={ev.id}
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center justify-between overflow-hidden py-2.5"
            >
              <span className="flex items-center gap-2 text-sm text-slate-700">
                <span className="text-base" aria-hidden>
                  {ev.merchant_emoji}
                </span>
                <span>
                  <span className="font-semibold">{ev.merchant_name}</span>
                  <span className="ml-1 text-xs text-slate-400">
                    +{ev.tx_count} tx
                  </span>
                </span>
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                {fmt(ev.ts)}
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}
