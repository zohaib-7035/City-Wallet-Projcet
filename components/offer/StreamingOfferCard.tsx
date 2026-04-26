"use client"

import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import type { OfferTone, WeatherData } from "@/lib/types"
import type { PartialOffer } from "@/lib/streamingOfferClient"

interface Theme {
  banner: string
  cardRadius: string
  heroRadius: string
}

const THEMES: Record<OfferTone, Theme> = {
  warm: {
    banner: "from-orange-400 to-red-400",
    cardRadius: "rounded-3xl",
    heroRadius: "rounded-2xl",
  },
  cozy: {
    banner: "from-amber-700 to-stone-700",
    cardRadius: "rounded-[2rem]",
    heroRadius: "rounded-3xl",
  },
  fresh: {
    banner: "from-emerald-400 to-teal-500",
    cardRadius: "rounded-2xl",
    heroRadius: "rounded-xl",
  },
  energetic: {
    banner: "from-blue-500 to-purple-600",
    cardRadius: "rounded-2xl",
    heroRadius: "rounded-lg",
  },
}

function heroSrc(
  category: string | undefined,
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
  return "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=900&q=80&auto=format&fit=crop"
}

interface Props {
  draft: PartialOffer
  weather?: WeatherData | null
  onSource: "cloud" | "device"
}

function ShimmerLine({ w }: { w: string }) {
  return (
    <div
      className={`h-4 ${w} animate-pulse rounded-md bg-slate-200`}
      aria-hidden
    />
  )
}

export default function StreamingOfferCard({ draft, weather, onSource }: Props) {
  const tone = draft.tone ?? "cozy"
  const theme = THEMES[tone] ?? THEMES.cozy
  const src = heroSrc(draft.category, tone, weather)

  return (
    <motion.div
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`mx-auto w-full max-w-sm overflow-hidden bg-white shadow-2xl ring-1 ring-black/5 ${theme.cardRadius}`}
    >
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-2xl leading-none" aria-hidden>
            {draft.merchant_emoji ?? "✨"}
          </span>
          <span className="truncate font-bold text-slate-900">
            {draft.merchant_name ?? "Generating…"}
          </span>
          {draft.distance_meters != null && (
            <span className="text-sm text-slate-500">
              · {draft.distance_meters}m
            </span>
          )}
        </div>
        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-violet-700">
          ✨ Streaming
        </span>
      </div>

      <div
        className={`relative mx-5 h-40 overflow-hidden ${theme.heroRadius} bg-slate-200 shadow-inner`}
      >
        <Image
          src={src}
          alt=""
          fill
          className="object-cover"
          sizes="(max-width: 448px) 100vw, 400px"
          priority={false}
        />
        <div
          className={`absolute inset-0 bg-gradient-to-t opacity-75 ${theme.banner}`}
          aria-hidden
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-6xl leading-none drop-shadow-md" aria-hidden>
            {draft.merchant_emoji ?? "✨"}
          </span>
        </div>

        <AnimatePresence>
          {draft.discount_percent != null && (
            <motion.div
              key="discount"
              initial={{ scale: 0.4, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 18,
              }}
              className="absolute right-3 top-3 flex h-[3.75rem] w-[3.75rem] flex-col items-center justify-center rounded-2xl bg-[#e63946] shadow-lg ring-2 ring-white/30"
            >
              <span className="text-[1.35rem] font-black leading-none text-white">
                {draft.discount_percent}%
              </span>
              <span className="text-[9px] font-bold uppercase tracking-widest text-white/90">
                OFF
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-5 pt-4">
        <span className="rounded bg-violet-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-violet-700 ring-1 ring-violet-200">
          GenUI · streaming live
        </span>
        <span
          className={`rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest ring-1 ${
            onSource === "device"
              ? "bg-emerald-100 text-emerald-700 ring-emerald-200"
              : "bg-sky-100 text-sky-700 ring-sky-200"
          }`}
        >
          {onSource === "device" ? "🔒 On-device" : "☁️ Cloud"}
        </span>
      </div>

      <div className="min-h-[3.25rem] px-5 pt-3">
        {draft.offer_title ? (
          <motion.h2
            key={draft.offer_title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-black leading-tight text-slate-900"
          >
            {draft.offer_title}
            <span className="ml-1 inline-block h-6 w-[3px] animate-pulse bg-slate-900 align-middle" />
          </motion.h2>
        ) : (
          <ShimmerLine w="w-3/4" />
        )}
      </div>

      <div className="min-h-[2.75rem] px-5 pt-3">
        {draft.offer_text ? (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="text-sm leading-relaxed text-slate-500"
          >
            {draft.offer_text}
          </motion.p>
        ) : (
          <div className="space-y-2">
            <ShimmerLine w="w-full" />
            <ShimmerLine w="w-5/6" />
          </div>
        )}
      </div>

      <div className="px-5 pt-3">
        {draft.urgency_text ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs font-semibold italic text-slate-400"
          >
            {draft.urgency_text}
          </motion.p>
        ) : (
          <ShimmerLine w="w-1/3" />
        )}
      </div>

      <div className="px-5 pb-5 pt-4">
        <div className="flex h-14 w-full items-center justify-center rounded-2xl bg-slate-200 text-sm font-semibold text-slate-500">
          <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-violet-500" />
          Assembling card…
        </div>

        {draft.reasoning ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-3 rounded-xl border-l-4 border-violet-400 bg-violet-50 px-4 py-3"
          >
            <p className="text-[10px] font-bold uppercase tracking-widest text-violet-500">
              Why this offer?
            </p>
            <p className="mt-1 text-[12px] font-medium leading-snug text-violet-900">
              {draft.reasoning}
            </p>
          </motion.div>
        ) : (
          <div className="mt-3 rounded-xl bg-slate-100 px-4 py-3">
            <ShimmerLine w="w-1/2" />
            <div className="mt-2 space-y-2">
              <ShimmerLine w="w-full" />
              <ShimmerLine w="w-2/3" />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}
