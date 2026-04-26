"use client"

import { useEffect, useState } from "react"

interface Ev {
  title: string
  url: string
  start_local: string
  timezone?: string
}

export default function EventsStrip() {
  const [items, setItems] = useState<Ev[]>([])
  const [err, setErr] = useState<string | null>(null)
  const [source, setSource] = useState<"live" | "fixture">("fixture")

  useEffect(() => {
    let cancelled = false
    async function run() {
      try {
        const res = await fetch("/api/events", { cache: "no-store" })
        const j = (await res.json()) as {
          events: Ev[]
          source?: string
          error?: string
          message?: string
        }
        if (cancelled) return
        if (j.error) setErr(j.error)
        setItems(j.events ?? [])
        setSource(j.source === "live" ? "live" : "fixture")
      } catch {
        if (!cancelled) setErr("Could not load events")
      }
    }
    run()
    return () => {
      cancelled = true
    }
  }, [])

  if (err && items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-3 text-center text-xs text-slate-400">
        Events: offline — demo uses cityConfig mock_events when needed.
      </div>
    )
  }

  if (items.length === 0) {
    return null
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Happenings near Stuttgart
        </p>
        <span
          className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest ring-1 ${
            source === "live"
              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
              : "bg-amber-50 text-amber-700 ring-amber-200"
          }`}
          title={
            source === "live"
              ? "Pulled from Eventbrite API"
              : "Demo fixture — Eventbrite fallback"
          }
        >
          {source === "live" ? "LIVE" : "FIXTURE"}
        </span>
      </div>
      <p className="mb-2 text-[11px] text-slate-400">
        City event calendar · demand signal for offer engine
      </p>
      <ul className="space-y-2">
        {items.map((e) => (
          <li key={`${e.title}-${e.start_local}`} className="text-sm">
            {e.url ? (
              <a
                href={e.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-slate-800 underline-offset-2 hover:underline"
              >
                {e.title}
              </a>
            ) : (
              <span className="font-semibold text-slate-800">{e.title}</span>
            )}
            {e.start_local && (
              <span className="ml-1 text-xs text-slate-500">
                · {e.start_local}
                {e.timezone ? ` (${e.timezone})` : ""}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
