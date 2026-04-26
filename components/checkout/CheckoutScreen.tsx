"use client"

import { useCallback, useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { motion } from "framer-motion"
import type { GeneratedOffer, RedemptionToken } from "@/lib/types"
import CountdownTimer from "@/components/offer/CountdownTimer"
import Toast from "@/components/ui/Toast"
import WeroCard from "@/components/checkout/WeroCard"
import LocalImpactCard from "@/components/checkout/LocalImpactCard"

const QRCodeSVG = dynamic(
  () => import("qrcode.react").then((m) => m.QRCodeSVG),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[210px] w-[210px] items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-500">
        Preparing QR…
      </div>
    ),
  }
)

interface Props {
  offer: GeneratedOffer
  onBack: () => void
  onExpired: () => void
}

export default function CheckoutScreen({ offer, onBack, onExpired }: Props) {
  const [token, setToken] = useState<RedemptionToken | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expired, setExpired] = useState(false)
  const [toastOpen, setToastOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState("")
  const [toastSub, setToastSub] = useState("")
  const [posRedeemed, setPosRedeemed] = useState(false)

  const closeToast = useCallback(() => setToastOpen(false), [])

  useEffect(() => {
    if (!token) return
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch("/api/cashback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phase: "qr_issued",
            offer_id: offer.offer_id,
            merchant_id: offer.merchant_id,
            merchant_name: offer.merchant_name,
            token_id: token.token_id,
            discount_percent: offer.discount_percent,
          }),
        })
        const data = (await res.json()) as {
          message?: string
          payone_note?: string
        }
        if (cancelled) return
        if (data.message) {
          setToastMsg(data.message)
          setToastSub(data.payone_note ?? "")
          setToastOpen(true)
        }
      } catch {
        // ignore
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token, offer])

  useEffect(() => {
    let cancelled = false

    async function run() {
      try {
        const res = await fetch("/api/redeem", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ offer }),
        })
        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as {
            error?: string
          }
          if (!cancelled) {
            setError(errBody.error ?? `Request failed (${res.status})`)
          }
          return
        }
        const data = (await res.json()) as RedemptionToken | { error: string }
        if (cancelled) return
        if ("error" in data && data.error) {
          setError(data.error)
        } else {
          setToken(data as RedemptionToken)
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Could not generate token"
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [offer])

  useEffect(() => {
    if (!token?.token_id || posRedeemed) return
    const id = token.token_id
    let cancelled = false
    const tick = async () => {
      try {
        const res = await fetch(
          `/api/token-status?tokenId=${encodeURIComponent(id)}`,
          { cache: "no-store" }
        )
        if (!res.ok) return
        const j = (await res.json()) as { status?: string }
        if (cancelled) return
        if (j.status === "redeemed") {
          setPosRedeemed(true)
          try {
            await fetch("/api/cashback", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                phase: "redeemed_pos",
                offer_id: offer.offer_id,
                merchant_id: offer.merchant_id,
                merchant_name: offer.merchant_name,
                token_id: id,
                discount_percent: offer.discount_percent,
              }),
            })
          } catch {
            // ignore
          }
        }
      } catch {
        // ignore
      }
    }
    void tick()
    const iv = setInterval(() => void tick(), 2500)
    return () => {
      cancelled = true
      clearInterval(iv)
    }
  }, [token, offer, posRedeemed])

  let qrPayload = ""
  if (token) {
    try {
      qrPayload = JSON.stringify({
        tokenId: token.token_id,
        merchant_id: token.merchant_id,
        discount_percent: token.discount_percent,
        expires_at: token.expires_at,
      })
    } catch {
      qrPayload = JSON.stringify({ tokenId: token.token_id })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white px-6 pb-24 pt-8">
      <div className="mx-auto max-w-md">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="text-center"
        >
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-5xl">
            {posRedeemed ? "💳" : "✅"}
          </div>
          <h1 className="mt-3 text-2xl font-black text-slate-900">
            {posRedeemed
              ? "Payment complete (simulated)"
              : "Your Offer is Ready!"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            <span className="mr-1" aria-hidden>
              {offer.merchant_emoji}
            </span>
            {offer.merchant_name} · {offer.distance_meters}m away
          </p>
        </motion.div>

        {posRedeemed && token && (
          <div className="mt-6 space-y-3">
            <WeroCard
              discountPercent={offer.discount_percent}
              merchantName={offer.merchant_name}
              tokenId={token.token_id}
            />
            <LocalImpactCard
              discountPercent={offer.discount_percent}
              merchantName={offer.merchant_name}
              category={offer.category}
            />
          </div>
        )}

        <div className="flex justify-center py-8">
          {loading && (
            <div
              className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600"
              role="status"
              aria-label="Generating token"
            />
          )}

          {!loading && error && (
            <div className="rounded-2xl bg-red-50 p-5 text-center text-red-700 ring-1 ring-red-200">
              <div className="text-3xl" aria-hidden>
                ⚠️
              </div>
              <p className="mt-1 text-sm font-semibold">{error}</p>
              <p className="mt-1 text-xs text-red-600">
                Show this screen at the counter — staff can apply your{" "}
                {offer.discount_percent}% manually.
              </p>
            </div>
          )}

          {!loading && !error && expired && (
            <div className="text-center text-red-600">
              <div className="text-5xl" aria-hidden>
                ⌛
              </div>
              <p className="mt-2 font-bold">This offer has expired</p>
            </div>
          )}

          {!loading && !error && !expired && token && !posRedeemed && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              className="rounded-2xl bg-white p-5 shadow-lg ring-1 ring-black/5"
            >
              <QRCodeSVG
                value={qrPayload}
                size={210}
                level="M"
                includeMargin={false}
              />
              <p className="mt-3 text-center text-xs text-slate-400">
                Show this to the cashier
              </p>
              <p className="mt-2 break-all text-center font-mono text-[10px] text-slate-300">
                {token.token_id}
              </p>
              <p className="mt-3 text-center text-[11px] text-slate-500">
                Waiting for POS scan… this screen updates when the merchant
                validates your code.
              </p>
            </motion.div>
          )}
        </div>

        {!loading && !error && token && !posRedeemed && (
          <>
            <div className="text-center">
              <p className="text-5xl font-black text-emerald-600">
                {offer.discount_percent}% OFF
              </p>
              <p className="mt-1 text-sm text-slate-500">{offer.offer_title}</p>
            </div>

            <div className="mt-4 flex justify-center">
              <CountdownTimer
                expiresAt={token.expires_at}
                onExpire={() => {
                  setExpired(true)
                  onExpired()
                }}
              />
            </div>
          </>
        )}

        <div className="mt-8 flex items-center justify-between text-xs text-slate-400">
          <button
            type="button"
            onClick={onBack}
            className="hover:text-slate-700"
          >
            ← Back
          </button>
          <span>🔒 Single-use code · Expires automatically</span>
        </div>
      </div>

      <Toast
        open={toastOpen}
        message={toastMsg}
        sub={toastSub}
        onClose={closeToast}
      />
    </div>
  )
}
