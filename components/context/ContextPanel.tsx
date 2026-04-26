"use client"

import type { ContextState } from "@/lib/types"

interface Props {
  context: ContextState | null
  loading: boolean
}

function Divider() {
  return <span className="h-4 w-px bg-slate-700/60" />
}

function SimBadge({ label }: { label: string }) {
  return (
    <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-amber-300 ring-1 ring-amber-400/30">
      {label}
    </span>
  )
}

function readableBehavior(b: string): string {
  return b.replace(/_/g, " ")
}

export default function ContextPanel({ context, loading }: Props) {
  if (loading || !context) {
    return (
      <div className="flex h-11 items-center gap-3 bg-slate-900 px-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-3 flex-1 max-w-[110px] animate-pulse rounded-full bg-slate-700/70"
          />
        ))}
      </div>
    )
  }

  return (
    <div className="flex h-auto min-h-11 w-full flex-wrap items-center gap-x-3 gap-y-1 overflow-x-auto bg-slate-900 px-4 py-2 text-[12px] font-medium text-white/90">
      {/* Weather — Live via OpenWeatherMap */}
      <span className="flex items-center gap-1.5 whitespace-nowrap">
        <span aria-hidden>🌡️</span>
        {Math.round(context.weather.temp_celsius)}°C
        <span className="text-white/50">·</span>
        <span className="text-white/70">{context.weather.description}</span>
        <SimBadge label="LIVE" />
      </span>
      <Divider />

      {/* Location */}
      <span className="flex items-center gap-1.5 whitespace-nowrap">
        <span aria-hidden>📍</span>
        Stuttgart Old Town
      </span>
      <Divider />

      {/* Time — Live */}
      <span className="flex items-center gap-1.5 whitespace-nowrap text-white/80">
        <span aria-hidden>🕐</span>
        {context.time.formatted}
        <SimBadge label="LIVE" />
      </span>
      <Divider />

      {/* User behaviour */}
      <span className="flex items-center gap-1.5 whitespace-nowrap text-white/80">
        <span aria-hidden>👤</span>
        {readableBehavior(context.user_behavior)}
      </span>

      {/* Payone demand proxy — simulated */}
      {context.nearest_quiet_merchant && (
        <>
          <Divider />
          <span className="flex items-center gap-1.5 whitespace-nowrap text-white/80">
            <span aria-hidden>📊</span>
            Payone demand proxy
            <SimBadge label="SIM" />
          </span>
        </>
      )}

      {/* Event signal — from Eventbrite / fixture */}
      {context.event_signal_active &&
        (context.nearby_events?.length ?? 0) > 0 && (
          <>
            <Divider />
            <span className="flex max-w-[220px] items-center gap-1 truncate text-amber-300">
              <span aria-hidden>🎟️</span>
              <span className="truncate">
                {context.nearby_events?.[0]?.title}
              </span>
              <SimBadge label="FIXTURE" />
            </span>
          </>
        )}

      {/* Offer ready indicator */}
      {context.triggered && (
        <>
          <Divider />
          <span className="ml-auto flex items-center gap-2 whitespace-nowrap text-green-400">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-400" />
            </span>
            Offer ready nearby
          </span>
        </>
      )}
    </div>
  )
}
