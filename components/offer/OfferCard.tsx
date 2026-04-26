"use client"

import { useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import type {
  GeneratedOffer,
  OfferTone,
  WeatherData,
} from "@/lib/types"
import CountdownTimer from "./CountdownTimer"

function mapsSearchUrl(merchantName: string, city: string): string {
  const q = encodeURIComponent(`${merchantName} ${city}`)
  return `https://www.google.com/maps/search/?api=1&query=${q}`
}

interface Props {
  offer: GeneratedOffer
  onClaim: () => void
  onDismiss: () => void
  /** Landing / marketing: no live timer (avoids hydration mismatch & expired preview). */
  previewMode?: boolean
  /** From context — drives GenUI overlays (rain, cold, layout). */
  weather?: WeatherData | null
  /** When city event calendar shaped demand this session. */
  eventSignal?: boolean
}

interface Theme {
  banner: string
  button: string
  cardRadius: string
  heroRadius: string
}

const THEMES: Record<OfferTone, Theme> = {
  warm: {
    banner: "from-orange-400 to-red-400",
    button: "bg-orange-500 hover:brightness-110",
    cardRadius: "rounded-3xl",
    heroRadius: "rounded-2xl",
  },
  cozy: {
    banner: "from-amber-700 to-stone-700",
    button: "bg-amber-600 hover:brightness-110",
    cardRadius: "rounded-[2rem]",
    heroRadius: "rounded-3xl",
  },
  fresh: {
    banner: "from-emerald-400 to-teal-500",
    button: "bg-emerald-500 hover:brightness-110",
    cardRadius: "rounded-2xl",
    heroRadius: "rounded-xl",
  },
  energetic: {
    banner: "from-blue-500 to-purple-600",
    button: "bg-blue-500 hover:brightness-110",
    cardRadius: "rounded-2xl",
    heroRadius: "rounded-lg",
  },
}

/** Curated Unsplash heroes — category × weather (no API key). */
function heroSrc(
  category: string,
  tone: OfferTone,
  w: WeatherData | null | undefined
): string {
  const cold = w?.is_cold ?? false
  const rain = w?.is_raining ?? false
  if (rain)
    return "https://images.unsplash.com/photo-1528164344705-47542687000d?w=900&q=80&auto=format&fit=crop"
  if (category === "bakery")
    return "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&q=80&auto=format&fit=crop"
  if (category === "pharmacy")
    return "https://images.unsplash.com/photo-1584308666744-24d5c474e2ae?w=900&q=80&auto=format&fit=crop"
  if (category === "bookshop")
    return "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=900&q=80&auto=format&fit=crop"
  if (category === "restaurant")
    return "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&q=80&auto=format&fit=crop"
  if (category === "retail")
    return "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=80&auto=format&fit=crop"
  if (cold || tone === "cozy")
    return "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=900&q=80&auto=format&fit=crop"
  if (tone === "fresh")
    return "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&q=80&auto=format&fit=crop"
  if (tone === "energetic")
    return "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=900&q=80&auto=format&fit=crop"
  return "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=900&q=80&auto=format&fit=crop"
}

interface SpeakButtonProps {
  offer: GeneratedOffer
  speaking: boolean
  onToggle: () => void
}

function SpeakButton({ speaking, onToggle }: SpeakButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={speaking ? "Stop narration" : "Read offer aloud"}
      title={speaking ? "Stop narration" : "🔊 Read aloud"}
      className={`rounded-full p-1.5 transition ${
        speaking
          ? "animate-pulse bg-violet-100 text-violet-700"
          : "text-slate-500 hover:bg-slate-100 hover:text-violet-600"
      }`}
    >
      {speaking ? (
        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="4" width="4" height="16"/>
          <rect x="14" y="4" width="4" height="16"/>
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
        </svg>
      )}
    </button>
  )
}

function NarrationOverlay({ offer, onClose }: { offer: GeneratedOffer; onClose: () => void }) {
  const text = `${offer.offer_title}. ${offer.offer_text}. ${offer.discount_percent}% off. ${offer.urgency_text}.`
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="mx-5 mb-2 rounded-2xl bg-violet-600 px-4 py-3 shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 flex shrink-0 items-center gap-0.5">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                animate={{ scaleY: [1, 2, 1] }}
                transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.15 }}
                className="inline-block h-3 w-0.5 rounded-full bg-white/80 origin-bottom"
              />
            ))}
          </span>
          <p className="text-[12px] font-medium leading-snug text-white/95">
            {text}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-full p-0.5 text-white/60 hover:text-white"
          aria-label="Stop narration"
        >
          ✕
        </button>
      </div>
    </motion.div>
  )
}

export default function OfferCard({
  offer,
  onClaim,
  onDismiss,
  previewMode = false,
  weather,
  eventSignal = false,
}: Props) {
  const [speaking, setSpeaking] = useState(false)

  const handleSpeakToggle = () => {
    if (speaking) {
      setSpeaking(false)
      return
    }
    setSpeaking(true)
    const words = `${offer.offer_title}. ${offer.offer_text}. ${offer.discount_percent}% off. ${offer.urgency_text}.`.split(" ").length
    setTimeout(() => setSpeaking(false), Math.max(5000, words * 420))
  }

  const theme = THEMES[offer.tone] ?? THEMES.cozy
  const expiresAt = offer.generated_at + offer.expiry_minutes * 60_000
  const src = heroSrc(offer.category, offer.tone, weather)
  const showRain = weather?.is_raining
  const showCold = weather?.is_cold && !showRain

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={`mx-auto w-full max-w-sm overflow-hidden bg-white shadow-2xl ring-1 ring-black/5 ${theme.cardRadius}`}
    >
      {/* ── Header row: merchant identity + dismiss ── */}
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-2xl leading-none" aria-hidden>
            {offer.merchant_emoji}
          </span>
          <span className="truncate font-bold text-slate-900">
            {offer.merchant_name}
          </span>
          <span className="text-sm text-slate-500">
            · {offer.distance_meters}m
          </span>
        </div>
        <div className="flex items-center gap-1">
          {!previewMode && (
            <SpeakButton offer={offer} speaking={speaking} onToggle={handleSpeakToggle} />
          )}
          <button
            type="button"
            aria-label="Dismiss offer"
            onClick={onDismiss}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Hero image with PINNED discount badge (top-right, first eye-anchor) ── */}
      <div
        className={`relative mx-5 h-40 overflow-hidden ${theme.heroRadius} bg-slate-200 shadow-inner`}
      >
        <Image
          src={src}
          alt={`${offer.merchant_name} – ${offer.offer_title}`}
          fill
          className="object-cover"
          sizes="(max-width: 448px) 100vw, 400px"
          priority={false}
        />
        {/* Gradient overlay */}
        <div
          className={`absolute inset-0 bg-gradient-to-t opacity-75 ${theme.banner}`}
          aria-hidden
        />

        {/* Weather overlays */}
        {showRain && (
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage: `repeating-linear-gradient(105deg, transparent, transparent 6px, rgba(255,255,255,0.35) 6px, rgba(255,255,255,0.35) 7px)`,
            }}
            aria-hidden
          />
        )}
        {showCold && !showRain && (
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: `radial-gradient(circle, white 1px, transparent 1px)`,
              backgroundSize: "14px 14px",
            }}
            aria-hidden
          />
        )}

        {/* Merchant emoji — centered */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-6xl leading-none drop-shadow-md" aria-hidden>
            {offer.merchant_emoji}
          </span>
        </div>

        {/* ── PINNED DISCOUNT BADGE — top-right, always visible ── */}
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2, delay: 0.25, ease: "easeOut" }}
          className="absolute right-3 top-3 flex h-[3.75rem] w-[3.75rem] flex-col items-center justify-center rounded-2xl bg-[#e63946] shadow-lg ring-2 ring-white/30"
          title="Sparkassen-style savings signal"
          aria-label={`${offer.discount_percent}% off`}
        >
          <span className="text-[1.35rem] font-black leading-none text-white">
            {offer.discount_percent}%
          </span>
          <span className="text-[9px] font-bold uppercase tracking-widest text-white/90">
            OFF
          </span>
        </motion.div>
      </div>

      {/* ── Narration overlay ── */}
      <AnimatePresence>
        {speaking && !previewMode && (
          <NarrationOverlay offer={offer} onClose={() => setSpeaking(false)} />
        )}
      </AnimatePresence>

      {/* ── Top-line badge row (live cards only) ── */}
      {!previewMode && (
        <div className="flex flex-wrap items-center gap-2 px-5 pt-4">
          <span className="rounded bg-violet-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-violet-700 ring-1 ring-violet-200">
            GenUI · AI-assembled
          </span>
          {eventSignal && (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-amber-700 ring-1 ring-amber-200">
              🎟️ Event signal active
            </span>
          )}
        </div>
      )}

      {/* ── Offer title ── */}
      <h2
        className={`px-5 text-3xl font-black leading-tight text-slate-900 ${
          previewMode ? "pt-5" : "pt-3"
        }`}
      >
        {offer.offer_title}
      </h2>

      {/* ── Offer body ── */}
      <p className="px-5 pt-2 text-sm leading-relaxed text-slate-500">
        {offer.offer_text}
      </p>

      {/* ── Urgency line ── */}
      <p className="px-5 pt-2 text-xs font-semibold italic text-slate-400">
        {offer.urgency_text}
      </p>

      {/* ── Countdown timer ── */}
      <div className="px-5 pt-3">
        {previewMode ? (
          <p className="text-sm tabular-nums text-slate-400">
            ⏱️ ~{offer.expiry_minutes} min window · preview
          </p>
        ) : (
          <CountdownTimer expiresAt={expiresAt} onExpire={onDismiss} />
        )}
      </div>

      {/* ── CTA + map + reasoning ── */}
      <div className="px-5 pb-5 pt-4">
        <motion.button
          whileTap={{ scale: 0.95 }}
          whileHover={{ filter: "brightness(1.05)" }}
          onClick={onClaim}
          aria-label={`Claim offer at ${offer.merchant_name}, ${offer.discount_percent}% off`}
          className={`flex h-14 w-full items-center justify-center rounded-2xl text-lg font-bold text-white shadow-lg transition ${theme.button}`}
        >
          Claim &amp; open checkout →
        </motion.button>
        <a
          href={mapsSearchUrl(offer.merchant_name, "Stuttgart")}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex h-11 w-full items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Navigate in Google Maps
        </a>

        {/* ── AI Reasoning callout (live only) ── */}
        {!previewMode && (
          <div className="mt-3 rounded-xl border-l-4 border-violet-400 bg-violet-50 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-violet-500">
              Why this offer?
            </p>
            <p className="mt-1 text-[12px] font-medium leading-snug text-violet-900">
              {offer.reasoning}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  )
}
