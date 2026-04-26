"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"
import { AnimatePresence, motion } from "framer-motion"
import merchantsRaw from "@/data/merchants.json"
import type { Merchant, GeneratedOffer, WeatherData } from "@/lib/types"
import {
  initialPosition,
  advancePosition,
  nearbyQuietMerchants,
  driftWeather,
  buildSimContext,
  type MiaPosition,
  type SimOffer,
} from "@/lib/miaSim"
import { buildOfferIntent } from "@/lib/intent"
import { streamOffer, type PartialOffer } from "@/lib/streamingOfferClient"
import StreamingOfferCard from "@/components/offer/StreamingOfferCard"
import MiaMap from "@/components/mia/MiaMap"
import MiaHUD, { type SimSpeed } from "@/components/mia/MiaHUD"
import CitySkyline from "@/components/wallet/CitySkyline"
import { simTimeData } from "@/lib/miaSim"

const MERCHANTS = merchantsRaw as Merchant[]

const BASE_WEATHER: WeatherData = {
  temp_celsius: 11,
  feels_like: 9,
  description: "overcast clouds",
  main: "Clouds",
  humidity: 72,
  is_cold: true,
  is_raining: false,
  icon_code: "04d",
}

/** Metres Mia walks per tick at 1× speed (tick = 1500ms) */
const METRES_PER_TICK_1X = 12

interface FiredEntry {
  id: string
  merchantId: string
  draft: PartialOffer | null
  final: GeneratedOffer | null
}

const MAX_CARDS = 3

export default function MiaController() {
  const [pos, setPos] = useState<MiaPosition>(initialPosition)
  const [weather, setWeather] = useState<WeatherData>(BASE_WEATHER)
  const [speed, setSpeed] = useState<SimSpeed>(2)
  const [running, setRunning] = useState(true)
  const [firedOffers, setFiredOffers] = useState<SimOffer[]>([])
  const [cards, setCards] = useState<FiredEntry[]>([])
  const [loopCount, setLoopCount] = useState(0)

  const posRef = useRef<MiaPosition>(initialPosition())
  const firedIdsRef = useRef<Set<string>>(new Set())
  const speedRef = useRef<SimSpeed>(2)
  const runningRef = useRef(true)
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map())

  speedRef.current = speed
  runningRef.current = running

  const fireOffer = useCallback((merchant: Merchant, currentPos: MiaPosition, currentWeather: WeatherData) => {
    const cardId = crypto.randomUUID()
    const abortCtrl = new AbortController()
    abortControllersRef.current.set(merchant.id, abortCtrl)

    // Add to fired list for map pulse
    const simOffer: SimOffer = {
      id: cardId,
      merchantId: merchant.id,
      merchantName: merchant.name,
      merchantEmoji: merchant.emoji,
      lat: merchant.lat,
      lon: merchant.lon,
      firedAt: Date.now(),
    }
    setFiredOffers((prev) => [...prev, simOffer])

    // Seed the card with scaffold so it appears immediately
    const scaffoldDraft: PartialOffer = {
      merchant_name: merchant.name,
      merchant_emoji: merchant.emoji,
      merchant_id: merchant.id,
      distance_meters: Math.round(
        Math.sqrt(
          (currentPos.lat - merchant.lat) ** 2 +
            (currentPos.lon - merchant.lon) ** 2
        ) * 111_000
      ),
      category: merchant.category,
      tone: merchant.rules.tone,
    }

    setCards((prev) => {
      const entry: FiredEntry = {
        id: cardId,
        merchantId: merchant.id,
        draft: scaffoldDraft,
        final: null,
      }
      return [entry, ...prev].slice(0, MAX_CARDS)
    })

    const ctx = buildSimContext(currentPos, currentWeather, merchant)
    const intent = buildOfferIntent(ctx)

    streamOffer(
      { intent, merchant_id: merchant.id, signal: abortCtrl.signal },
      {
        onPartial: (p) => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === cardId ? { ...c, draft: { ...scaffoldDraft, ...p } } : c
            )
          )
        },
        onDone: (final) => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === cardId ? { ...c, final, draft: null } : c
            )
          )
          abortControllersRef.current.delete(merchant.id)
        },
        onError: () => {
          abortControllersRef.current.delete(merchant.id)
        },
      }
    )
  }, [])

  // Main simulation tick
  useEffect(() => {
    const tick = () => {
      if (!runningRef.current) return

      const metres = METRES_PER_TICK_1X * speedRef.current
      const { pos: next, looped } = advancePosition(posRef.current, metres)
      posRef.current = next

      // Drift weather
      const drifted = driftWeather(BASE_WEATHER, next.simMinute)
      setWeather(drifted)
      setPos({ ...next })

      // Check geofences
      const triggers = nearbyQuietMerchants(next, MERCHANTS, 80)
      for (const m of triggers) {
        if (!firedIdsRef.current.has(m.id)) {
          firedIdsRef.current.add(m.id)
          fireOffer(m, next, drifted)
        }
      }

      if (looped) {
        firedIdsRef.current.clear()
        setFiredOffers([])
        setCards([])
        setLoopCount((c) => c + 1)
        // Cancel in-flight streams
        for (const ctrl of abortControllersRef.current.values()) {
          ctrl.abort()
        }
        abortControllersRef.current.clear()
      }
    }

    const interval = setInterval(tick, Math.round(1500 / speed))
    return () => clearInterval(interval)
  }, [speed, running, fireOffer])

  function handleRestart() {
    posRef.current = initialPosition()
    firedIdsRef.current.clear()
    for (const ctrl of abortControllersRef.current.values()) ctrl.abort()
    abortControllersRef.current.clear()
    setPos(initialPosition())
    setWeather(BASE_WEATHER)
    setFiredOffers([])
    setCards([])
    setLoopCount((c) => c + 1)
    setRunning(true)
  }

  const simTime = simTimeData(pos.simMinute)

  return (
    <div className="space-y-4">
      {/* Skyline reacts to sim weather + time */}
      <CitySkyline weather={weather} time={simTime} />

      {/* HUD */}
      <MiaHUD
        pos={pos}
        firedOffers={firedOffers}
        speed={speed}
        running={running}
        onSpeedChange={setSpeed}
        onPause={() => setRunning(false)}
        onResume={() => setRunning(true)}
        onRestart={handleRestart}
      />

      {/* Map + offer stack side by side on desktop */}
      <div className="grid gap-4 lg:grid-cols-[1.4fr,1fr]">
        {/* Map */}
        <MiaMap
          mia={pos}
          merchants={MERCHANTS}
          firedOffers={firedOffers}
        />

        {/* Live offer stack */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-violet-600" />
            </span>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Live offer stack · {cards.length} active
            </p>
            {loopCount > 0 && (
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[9px] font-bold text-indigo-600">
                Loop {loopCount + 1}
              </span>
            )}
          </div>

          {cards.length === 0 && (
            <div className="flex h-40 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
              Waiting for Mia to enter a geofence…
            </div>
          )}

          <AnimatePresence initial={false}>
            {cards.map((card) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 240, damping: 22 }}
              >
                {card.draft && !card.final && (
                  <StreamingOfferCard
                    draft={card.draft}
                    weather={weather}
                    onSource="cloud"
                  />
                )}
                {card.final && (
                  <div className="overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-black/5">
                    <div className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-2">
                      <span className="text-lg">{card.final.merchant_emoji}</span>
                      <span className="font-bold text-white">{card.final.merchant_name}</span>
                      <span className="ml-auto rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                        {card.final.discount_percent}% off
                      </span>
                    </div>
                    <div className="px-4 py-3">
                      <p className="text-base font-black text-slate-900">{card.final.offer_title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">{card.final.offer_text}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-[10px] font-semibold italic text-slate-400">{card.final.urgency_text}</span>
                        <span className="ml-auto rounded bg-violet-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-violet-600">
                          GenUI
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Context state strip */}
      <div className="rounded-2xl bg-slate-800 px-4 py-3 font-mono text-[11px] text-emerald-300">
        <span className="mr-2 text-white/40">composite_state:</span>
        {pos.simMinute > 0
          ? `mia_sim + ${weather.main.toUpperCase()} + ${simTime.period.toUpperCase()} + ${weather.is_cold ? "COLD" : "MILD"} · ${pos.label}`
          : "Initializing…"}
      </div>
    </div>
  )
}
