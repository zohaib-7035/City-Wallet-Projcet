"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import type { ValidationResult } from "@/lib/types"
import Toast from "@/components/ui/Toast"

const RECENT_REDEMPTIONS = [
  { time: "13:42", offer: "Cold outside? ☕", discount: 18, status: "redeemed" },
  { time: "13:11", offer: "A warm seat for the rain", discount: 15, status: "redeemed" },
  { time: "12:58", offer: "Your cappuccino is waiting", discount: 20, status: "claimed" },
  { time: "12:30", offer: "Quiet booth · fresh batch", discount: 15, status: "redeemed" },
  { time: "12:02", offer: "Lunchtime warmth", discount: 12, status: "expired" },
]

const BADGE: Record<string, string> = {
  redeemed: "bg-emerald-100 text-emerald-700",
  claimed: "bg-blue-100 text-blue-700",
  expired: "bg-slate-100 text-slate-500",
}

export default function MerchantScan() {
  const [tokenInput, setTokenInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ValidationResult | null>(null)
  const [toastOpen, setToastOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState("")
  const [toastSub, setToastSub] = useState("")

  /** Customer QR encodes JSON `{ tokenId, … }` — accept raw UUID or full JSON. */
  function parseTokenId(raw: string): string {
    const t = raw.trim()
    if (t.startsWith("{")) {
      try {
        const j = JSON.parse(t) as { tokenId?: string; token_id?: string }
        return (j.tokenId ?? j.token_id ?? "").trim() || t
      } catch {
        return t
      }
    }
    return t
  }

  async function validate() {
    if (!tokenInput.trim()) return
    const tokenId = parseTokenId(tokenInput)
    if (!tokenId) return
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch("/api/validate-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tokenId }),
      })
      const payload = (await res.json()) as ValidationResult & { error?: string }
      if (!res.ok) {
        setResult({
          valid: false,
          reason: payload.error ?? `Request failed (${res.status})`,
        })
        return
      }
      setResult(payload)

      if (payload.valid && payload.token) {
        try {
          const cb = await fetch("/api/cashback", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              phase: "redeemed_pos",
              offer_id: payload.token.offer_id,
              merchant_id: payload.token.merchant_id,
              merchant_name: payload.token.merchant_name,
              token_id: payload.token.token_id,
              discount_percent: payload.token.discount_percent,
            }),
          })
          const j = (await cb.json()) as {
            message?: string
            payone_note?: string
          }
          if (j.message) {
            setToastMsg(j.message)
            setToastSub(j.payone_note ?? "")
            setToastOpen(true)
          }
        } catch {
          // ignore
        }
      }
    } catch {
      setResult({ valid: false, reason: "Network error" })
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setResult(null)
    setTokenInput("")
  }

  return (
    <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Validate token</h2>
        <p className="text-sm text-slate-500">
          The token is the long <span className="font-mono">token id</span> on the
          customer&apos;s checkout screen (under the QR). You can paste that id
          only, or the full JSON string from the QR.
        </p>
      </div>

      <div className="space-y-2">
        <input
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value)}
          placeholder="paste token id"
          className="block w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
        />
        <button
          type="button"
          onClick={validate}
          disabled={loading || !tokenInput.trim()}
          className="flex h-12 w-full items-center justify-center rounded-2xl bg-blue-500 font-bold text-white shadow-md transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {loading ? "Validating…" : "Validate Token"}
        </button>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            className={
              result.valid
                ? "rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-200"
                : "rounded-2xl bg-red-50 p-5 ring-1 ring-red-200"
            }
          >
            {result.valid && result.token ? (
              <div className="text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-3xl">
                  ✅
                </div>
                <p className="mt-2 text-xl font-black text-emerald-700">
                  Valid! Apply {result.token.discount_percent}% Discount
                </p>
                <p className="mt-1 text-sm text-emerald-700/80">
                  {result.token.offer_title}
                </p>
                <p className="mt-2 text-xs text-emerald-700/70">
                  Token redeemed ✓
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-4 inline-flex h-9 items-center rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white hover:brightness-110"
                >
                  Scan another
                </button>
              </div>
            ) : (
              <div className="text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-100 text-3xl">
                  ❌
                </div>
                <p className="mt-2 text-lg font-bold text-red-700">
                  {result.reason ?? "Invalid token"}
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-4 inline-flex h-9 items-center rounded-full bg-red-600 px-4 text-xs font-semibold text-white hover:brightness-110"
                >
                  Try again
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          Recent redemptions
        </h3>
        <div className="overflow-hidden rounded-2xl border border-slate-100">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-3 py-2">Time</th>
                <th className="px-3 py-2">Offer</th>
                <th className="px-3 py-2 text-right">Disc.</th>
                <th className="px-3 py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {RECENT_REDEMPTIONS.map((r, i) => (
                <tr key={i}>
                  <td className="px-3 py-2 font-mono text-xs text-slate-500">
                    {r.time}
                  </td>
                  <td className="px-3 py-2 text-slate-700">{r.offer}</td>
                  <td className="px-3 py-2 text-right font-semibold tabular-nums text-slate-700">
                    {r.discount}%
                  </td>
                  <td className="px-3 py-2 text-right">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${BADGE[r.status]}`}
                    >
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Toast
        open={toastOpen}
        message={toastMsg}
        sub={toastSub}
        onClose={() => setToastOpen(false)}
      />
    </div>
  )
}
