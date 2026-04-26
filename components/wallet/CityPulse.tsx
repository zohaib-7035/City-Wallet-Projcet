"use client"

import { useEffect, useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"

interface TxEvent {
  id: string
  merchant_name: string
  merchant_emoji: string
  tx_count: number
  ts: number
}

const MAX_VISIBLE = 4

export default function CityPulse() {
  const [events, setEvents] = useState<TxEvent[]>([])
  const [connected, setConnected] = useState(false)
  const esRef = useRef<EventSource | null>(null)

  useEffect(() => {
    if (typeof window === "undefined") return

    const es = new EventSource("/api/payone-stream")
    esRef.current = es

    es.addEventListener("open", () => setConnected(true))
    es.addEventListener("error", () => setConnected(false))

    es.onmessage = (e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data as string) as {
          type: string
          merchant_name?: string
          merchant_emoji?: string
          tx_count?: number
          ts?: number
        }
        if (data.type !== "tx") return
        const ev: TxEvent = {
          id: crypto.randomUUID(),
          merchant_name: data.merchant_name ?? "Unknown",
          merchant_emoji: data.merchant_emoji ?? "🏪",
          tx_count: data.tx_count ?? 1,
          ts: data.ts ?? Date.now(),
        }
        setEvents((prev) => [ev, ...prev].slice(0, MAX_VISIBLE))
      } catch {
        // malformed frame — ignore
      }
    }

    return () => {
      es.close()
      setConnected(false)
    }
  }, [])

  return (
    <div className="rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-100">
      <div className="mb-2 flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
              connected ? "animate-ping bg-emerald-400" : "bg-slate-300"
            }`}
          />
          <span
            className={`relative inline-flex h-2 w-2 rounded-full ${
              connected ? "bg-emerald-500" : "bg-slate-300"
            }`}
          />
        </span>
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
          City Pulse
        </span>
        <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-600">
          SSE · LIVE
        </span>
        <span className="ml-auto text-[10px] text-slate-400">
          Payone network · SIM
        </span>
      </div>

      {events.length === 0 && (
        <p className="text-[11px] text-slate-400 italic">
          Waiting for transactions…
        </p>
      )}

      <ul className="space-y-1.5">
        <AnimatePresence initial={false}>
          {events.map((ev) => (
            <motion.li
              key={ev.id}
              initial={{ opacity: 0, x: -10, height: 0 }}
              animate={{ opacity: 1, x: 0, height: "auto" }}
              exit={{ opacity: 0, x: 10, height: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center gap-2 overflow-hidden"
            >
              {/* Expanding ring */}
              <span className="relative flex h-6 w-6 shrink-0 items-center justify-center">
                <span className="absolute h-6 w-6 animate-ping rounded-full bg-violet-200 opacity-50" />
                <span className="relative grid h-5 w-5 place-items-center rounded-full bg-violet-100 text-[11px]">
                  {ev.merchant_emoji}
                </span>
              </span>

              <div className="flex min-w-0 flex-1 items-baseline gap-1">
                <span className="truncate text-[12px] font-semibold text-slate-800">
                  {ev.merchant_name}
                </span>
                <span className="shrink-0 text-[11px] text-slate-500">
                  +{ev.tx_count} tx
                </span>
              </div>

              <span className="shrink-0 text-[10px] text-slate-400">
                {new Date(ev.ts).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}
