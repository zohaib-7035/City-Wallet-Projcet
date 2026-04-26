"use client"

import { useEffect, useState } from "react"

interface Row {
  time: string
  offer: string
  discount: number
  status: "redeemed" | "claimed" | "expired" | "generated"
}

const STATUS_STYLES: Record<Row["status"], string> = {
  redeemed: "bg-emerald-100 text-emerald-700",
  claimed: "bg-blue-100 text-blue-700",
  expired: "bg-slate-100 text-slate-500",
  generated: "bg-amber-100 text-amber-700",
}

function formatTime(iso: string): string {
  try {
    const d = new Date(iso)
    return d.toLocaleTimeString("de-DE", {
      hour: "2-digit",
      minute: "2-digit",
    })
  } catch {
    return "—"
  }
}

interface Props {
  merchantId?: string
}

export default function OfferHistoryTable({ merchantId = "M_MUELLER" }: Props) {
  const [rows, setRows] = useState<Row[]>([])
  const [live, setLive] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch(
          `/api/merchant-offers?merchant_id=${encodeURIComponent(merchantId)}&limit=20`,
          { cache: "no-store" }
        )
        const j = (await res.json()) as {
          rows?: Array<{
            offer: string
            discount: number
            status: string
            created_at: string
          }>
          live?: boolean
        }
        if (cancelled) return
        setLive(Boolean(j.live))
        const r = (j.rows ?? []).map((x) => ({
          time: formatTime(x.created_at),
          offer: x.offer,
          discount: x.discount,
          status: (x.status as Row["status"]) || "generated",
        }))
        setRows(r)
      } catch {
        if (!cancelled) setRows([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [merchantId])

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Recent offers</h3>
          <p className="text-xs text-slate-500">
            {live
              ? "Live from Supabase — aggregate only, no per-user data"
              : "Payone simulator feed — connect Supabase for live offer_logs"}
          </p>
        </div>
        <span
          className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest ring-1 ${
            live
              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
              : "bg-amber-50 text-amber-700 ring-amber-200"
          }`}
        >
          {live ? "LIVE" : "SIM"}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-2">Time</th>
              <th className="px-3 py-2">Offer</th>
              <th className="px-3 py-2 text-right">Discount</th>
              <th className="px-5 py-2 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-5 py-6 text-center text-xs text-slate-400"
                >
                  No rows yet — generate an offer from the wallet, then claim &
                  redeem.
                </td>
              </tr>
            ) : (
              rows.map((r, i) => (
                <tr key={`${r.time}-${i}`} className="hover:bg-slate-50">
                  <td className="px-5 py-2.5 font-mono text-xs text-slate-500">
                    {r.time}
                  </td>
                  <td className="px-3 py-2.5">{r.offer}</td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular-nums">
                    {r.discount}%
                  </td>
                  <td className="px-5 py-2.5 text-right">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${STATUS_STYLES[r.status] ?? STATUS_STYLES.generated}`}
                    >
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
