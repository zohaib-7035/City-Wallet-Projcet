"use client"

import { Suspense, useCallback, useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { parse, ALL } from "partial-json"
import ContextPanel from "@/components/context/ContextPanel"
import OfferCard from "@/components/offer/OfferCard"
import OfferSkeleton from "@/components/offer/OfferSkeleton"
import StreamingOfferCard from "@/components/offer/StreamingOfferCard"
import CheckoutScreen from "@/components/checkout/CheckoutScreen"
import PrivacyBanner from "@/components/privacy/PrivacyBanner"
import WalletMap from "@/components/map/WalletMap"
import { buildOfferIntent } from "@/lib/intent"
import EventsStrip from "@/components/wallet/EventsStrip"
import WalletStepNav from "@/components/wallet/WalletStepNav"
import GdprPayloadPanel from "@/components/wallet/GdprPayloadPanel"
import CitySkyline from "@/components/wallet/CitySkyline"
import CityPulse from "@/components/wallet/CityPulse"
import AiModeToggle, {
  readStoredMode,
  writeStoredMode,
  type AiMode,
} from "@/components/wallet/AiModeToggle"
import OnDeviceModelLoader from "@/components/wallet/OnDeviceModelLoader"
import TrailCard from "@/components/wallet/TrailCard"
import { streamOffer, type PartialOffer } from "@/lib/streamingOfferClient"
import {
  preloadOnDeviceModel,
  streamOfferOnDevice,
  isWebGPUAvailable,
} from "@/lib/onDeviceLLM"
import { notifyOffer } from "@/lib/pushNotification"
import { diffContext } from "@/lib/contextDiff"
import type { CityTrail, TrailStop } from "@/lib/trailGenerator"
import type {
  ContextState,
  GeneratedOffer,
  Merchant,
} from "@/lib/types"
import cityConfig from "@/data/cityConfig.json"

const STORAGE_KEY = "cwallet_privacy_v1"

type AppState =
  | "privacy"
  | "loading"
  | "streaming"
  | "offer"
  | "trail"
  | "checkout"
  | "no_offer"
  | "error"

function NoOfferState({ onRetry }: { onRetry: () => void }) {
  return (
    <motion.div
      initial={{ y: 12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="mx-auto mt-10 max-w-sm rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-100"
    >
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-slate-100 text-3xl">
        🌤️
      </div>
      <p className="mt-3 text-lg font-bold text-slate-900">
        No offer for this moment.
      </p>
      <p className="mt-1 text-sm text-slate-500">
        Nothing nearby is in a quiet period right now. Check back soon.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex h-11 items-center rounded-2xl bg-slate-900 px-5 text-sm font-semibold text-white hover:brightness-110"
      >
        Re-scan
      </button>
    </motion.div>
  )
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="mx-auto mt-10 max-w-sm rounded-3xl bg-red-50 p-8 text-center ring-1 ring-red-200">
      <div className="text-3xl" aria-hidden>
        ⚠️
      </div>
      <p className="mt-2 text-lg font-bold text-red-700">Something broke.</p>
      <p className="mt-1 text-sm text-red-600">
        We could not reach the context service.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex h-11 items-center rounded-2xl bg-red-600 px-5 text-sm font-semibold text-white hover:brightness-110"
      >
        Retry
      </button>
    </div>
  )
}

function buildPartialFromJson(
  jsonBuffer: string,
  scaffold: PartialOffer
): PartialOffer | null {
  try {
    const partial = parse(jsonBuffer, ALL) as PartialOffer
    return { ...scaffold, ...partial }
  } catch {
    return null
  }
}

function WalletInner() {
  const searchParams = useSearchParams()
  const scenario = searchParams.get("scenario")

  const [appState, setAppState] = useState<AppState>("loading")
  const [context, setContext] = useState<ContextState | null>(null)
  const [offer, setOffer] = useState<GeneratedOffer | null>(null)
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null)

  // Streaming state
  const [streamingDraft, setStreamingDraft] = useState<PartialOffer | null>(
    null
  )

  // AI mode + on-device loader state
  const [aiMode, setAiMode] = useState<AiMode>("cloud")
  const [deviceProgress, setDeviceProgress] = useState({
    visible: false,
    progress: 0,
    text: "",
    ready: false,
  })
  const lastSourceRef = useRef<"cloud" | "device">("cloud")

  // Trail state
  const [trail, setTrail] = useState<CityTrail | null>(null)
  const [trailLoading, setTrailLoading] = useState(false)

  // Background re-scan
  const [rescanEnabled, setRescanEnabled] = useState(true)
  const [rescanPulse, setRescanPulse] = useState(false)
  const contextRef = useRef<ContextState | null>(null)

  // Hydrate AI mode from localStorage on mount
  useEffect(() => {
    setAiMode(readStoredMode())
  }, [])

  // Pre-load on-device model when user picks "device"
  useEffect(() => {
    if (aiMode !== "device") return
    if (!isWebGPUAvailable()) return
    if (deviceProgress.ready) return

    setDeviceProgress({
      visible: true,
      progress: 0,
      text: "Initializing WebGPU…",
      ready: false,
    })
    preloadOnDeviceModel(({ progress, text }) => {
      setDeviceProgress((prev) => ({
        ...prev,
        visible: true,
        progress,
        text,
      }))
    }).then((eng) => {
      if (eng) {
        setDeviceProgress({
          visible: true,
          progress: 1,
          text: "Model ready · cached locally.",
          ready: true,
        })
      } else {
        setDeviceProgress((prev) => ({ ...prev, visible: false }))
      }
    })
  }, [aiMode, deviceProgress.ready])

  const handleAiModeChange = useCallback((m: AiMode) => {
    setAiMode(m)
    writeStoredMode(m)
  }, [])

  const generateStreaming = useCallback(
    async (ctx: ContextState, merchantId: string) => {
      setAppState("streaming")
      setStreamingDraft(null)
      setOffer(null)
      // #region agent log
      fetch('http://127.0.0.1:7938/ingest/1ae00aa0-c2ec-4427-b7aa-be79a16acecb',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'17e125'},body:JSON.stringify({sessionId:'17e125',location:'wallet/page.tsx:generateStreaming',message:'generateStreaming started',data:{merchantId,aiMode},timestamp:Date.now(),runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion

      const intent = buildOfferIntent(ctx)

      if (aiMode === "device" && deviceProgress.ready) {
        // ── ON-DEVICE PATH — nothing leaves the browser ──
        lastSourceRef.current = "device"
        const merchant = (ctx.nearest_quiet_merchant ??
          ctx.merchants_nearby?.[0]) as Merchant | undefined
        if (!merchant) {
          setAppState("error")
          return
        }

        let scaffold: PartialOffer = {}
        let jsonBuffer = ""
        let lastSnapshot: PartialOffer = {}

        await streamOfferOnDevice(ctx, merchant, {
          onScaffold: (s) => {
            scaffold = s as PartialOffer
            lastSnapshot = { ...scaffold }
            setStreamingDraft({ ...lastSnapshot })
          },
          onToken: (chunk) => {
            jsonBuffer += chunk
            const next = buildPartialFromJson(jsonBuffer, scaffold)
            if (next) {
              lastSnapshot = next
              setStreamingDraft({ ...next })
            }
          },
          onDone: () => {
            const final: GeneratedOffer = {
              offer_id:
                lastSnapshot.offer_id ??
                scaffold.offer_id ??
                crypto.randomUUID(),
              offer_title:
                lastSnapshot.offer_title ?? "Made for this moment",
              offer_text:
                lastSnapshot.offer_text ??
                `${merchant.name} has something good for you nearby.`,
              discount_percent: lastSnapshot.discount_percent ?? 12,
              expiry_minutes: lastSnapshot.expiry_minutes ?? 20,
              tone: lastSnapshot.tone ?? merchant.rules.tone,
              urgency_text: lastSnapshot.urgency_text ?? "Next 20 minutes",
              merchant_name: merchant.name,
              merchant_id: merchant.id,
              merchant_emoji: merchant.emoji,
              distance_meters: merchant.distance_meters,
              category: merchant.category,
              reasoning:
                lastSnapshot.reasoning ?? "Generated on-device from current context.",
              generated_at: Date.now(),
            }
            setOffer(final)
            notifyOffer(final)
            setAppState("offer")
          },
          onError: () => {
            setAppState("error")
          },
        })
        return
      }

      // ── CLOUD STREAMING PATH ──
      lastSourceRef.current = "cloud"
      try {
        await streamOffer(
          { intent, merchant_id: merchantId },
          {
            onPartial: (p) => setStreamingDraft({ ...p }),
            onDone: (final) => {
              setOffer(final)
              notifyOffer(final)
              setAppState("offer")
            },
            onError: () => setAppState("error"),
          }
        )
      } catch {
        setAppState("error")
      }
    },
    [aiMode, deviceProgress.ready]
  )

  const runDetectionFlow = useCallback(async () => {
    setAppState("loading")
    setOffer(null)
    setStreamingDraft(null)
    setTrail(null)

    let lat = cityConfig.default_lat
    let lon = cityConfig.default_lon

    try {
      if (typeof navigator !== "undefined" && "geolocation" in navigator) {
        await new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              lat = pos.coords.latitude
              lon = pos.coords.longitude
              resolve()
            },
            () => resolve(),
            { timeout: 3000, maximumAge: 60_000 }
          )
        })
      }
    } catch {
      // ignore
    }

    setCoords({ lat, lon })

    try {
      const ctxRes = await fetch(`/api/context?lat=${lat}&lon=${lon}`, {
        cache: "no-store",
      })
      const ctx = (await ctxRes.json()) as ContextState
      setContext(ctx)
      // #region agent log
      fetch('http://127.0.0.1:7938/ingest/1ae00aa0-c2ec-4427-b7aa-be79a16acecb',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'17e125'},body:JSON.stringify({sessionId:'17e125',location:'wallet/page.tsx:317',message:'context fetched',data:{triggered:ctx.triggered,merchant:ctx.nearest_quiet_merchant?.id??null,composite:ctx.composite_state},timestamp:Date.now(),runId:'run1',hypothesisId:'B'})}).catch(()=>{});
      // #endregion

      if (!ctx.triggered || !ctx.nearest_quiet_merchant) {
        setAppState("no_offer")
        // #region agent log
        fetch('http://127.0.0.1:7938/ingest/1ae00aa0-c2ec-4427-b7aa-be79a16acecb',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'17e125'},body:JSON.stringify({sessionId:'17e125',location:'wallet/page.tsx:321',message:'no_offer state — triggered=false or no merchant',data:{triggered:ctx.triggered,merchant:ctx.nearest_quiet_merchant},timestamp:Date.now(),runId:'run1',hypothesisId:'B'})}).catch(()=>{});
        // #endregion
        return
      }

      await generateStreaming(ctx, ctx.nearest_quiet_merchant.id)
    } catch(err) {
      // #region agent log
      fetch('http://127.0.0.1:7938/ingest/1ae00aa0-c2ec-4427-b7aa-be79a16acecb',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'17e125'},body:JSON.stringify({sessionId:'17e125',location:'wallet/page.tsx:catch',message:'runDetectionFlow threw',data:{err:String(err)},timestamp:Date.now(),runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      setAppState("error")
    }
  }, [generateStreaming])

  const buildTrail = useCallback(async () => {
    if (!context) return
    setTrailLoading(true)
    try {
      const res = await fetch("/api/generate-trail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: buildOfferIntent(context) }),
      })
      const t = (await res.json()) as CityTrail
      setTrail(t)
      setAppState("trail")
    } catch {
      // stay on offer view
    } finally {
      setTrailLoading(false)
    }
  }, [context])

  const claimTrailStop = useCallback(
    async (stop: TrailStop) => {
      // Synthesize a GeneratedOffer for the stop and route to checkout.
      const synth: GeneratedOffer = {
        offer_id: crypto.randomUUID(),
        offer_title: stop.micro_offer_title,
        offer_text: stop.micro_offer_text,
        discount_percent: stop.discount_percent,
        expiry_minutes: 25,
        tone: stop.tone,
        urgency_text: `Stop ${stop.step_offset_minutes === 0 ? 1 : "next"} of trail · ~${stop.walk_minutes} min away`,
        merchant_name: stop.merchant_name,
        merchant_id: stop.merchant_id,
        merchant_emoji: stop.merchant_emoji,
        distance_meters: stop.distance_meters,
        category: stop.category,
        reasoning: trail
          ? `Part of your ${trail.total_minutes}-minute Stadt-Trail across ${trail.stops.length} merchants.`
          : "Part of a multi-merchant trail.",
        generated_at: Date.now(),
      }
      setOffer(synth)
      setAppState("checkout")
    },
    [trail]
  )

  // Keep contextRef in sync so the re-scan poller can read latest context.
  useEffect(() => {
    contextRef.current = context
  }, [context])

  useEffect(() => {
    if (typeof window === "undefined") return
    const accepted = window.localStorage.getItem(STORAGE_KEY) === "1"
    // #region agent log
    fetch('http://127.0.0.1:7938/ingest/1ae00aa0-c2ec-4427-b7aa-be79a16acecb',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'17e125'},body:JSON.stringify({sessionId:'17e125',location:'wallet/page.tsx:384',message:'init effect — privacy check',data:{accepted},timestamp:Date.now(),runId:'run1',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    if (!accepted) {
      setAppState("privacy")
      return
    }
    runDetectionFlow()
  }, [runDetectionFlow])

  useEffect(() => {
    if (!scenario) return
  }, [scenario])

  // Background context re-scan every 60 seconds.
  // Only fires a new offer when composite_state meaningfully changes
  // (new weather tag, demand drop, event signal flip).
  useEffect(() => {
    if (!rescanEnabled) return
    const timer = setInterval(async () => {
      const prev = contextRef.current
      if (!prev || !coords) return
      // Only re-scan when wallet is idle (showing an offer or no_offer)
      setRescanPulse(true)
      setTimeout(() => setRescanPulse(false), 1200)
      try {
        const res = await fetch(
          `/api/context?lat=${coords.lat}&lon=${coords.lon}`,
          { cache: "no-store" }
        )
        const next = (await res.json()) as ContextState
        const { changed } = diffContext(prev, next)
        if (changed && next.triggered && next.nearest_quiet_merchant) {
          setContext(next)
          await generateStreaming(next, next.nearest_quiet_merchant.id)
        }
      } catch {
        // silently ignore — user stays on current offer
      }
    }, 60_000)
    return () => clearInterval(timer)
  }, [rescanEnabled, coords, generateStreaming])

  const showFlowSteps =
    appState === "loading" ||
    appState === "streaming" ||
    appState === "offer" ||
    appState === "trail" ||
    appState === "checkout"

  // Map route from active trail
  const trailRoute =
    appState === "trail" && trail && coords
      ? [
          { lat: coords.lat, lng: coords.lon },
          ...trail.stops.map((s) => ({ lat: s.lat, lng: s.lon })),
        ]
      : undefined

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      {/* Animated city skyline — weather + hour reactive */}
      <CitySkyline weather={context?.weather} time={context?.time} />

      {appState !== "privacy" && (
        <WalletStepNav
          appState={appState === "streaming" ? "loading" : appState}
          showSteps={showFlowSteps}
        />
      )}
      <ContextPanel context={context} loading={appState === "loading"} />

      {coords && appState !== "privacy" && appState !== "checkout" && (
        <div className="mx-auto max-w-md space-y-3 px-4 pt-2">
          <WalletMap
            lat={coords.lat}
            lng={coords.lon}
            label="You (approx.)"
            pins={
              context?.merchants_nearby?.map((m) => ({
                id: m.id,
                lat: m.lat,
                lng: m.lon,
                title: m.name,
                status: m.demand.status,
              })) ?? []
            }
            route={trailRoute}
          />
          <EventsStrip />
          <CityPulse />

          <AiModeToggle
            value={aiMode}
            onChange={handleAiModeChange}
            deviceReady={deviceProgress.ready}
          />

          <OnDeviceModelLoader
            visible={deviceProgress.visible}
            progress={deviceProgress.progress}
            text={deviceProgress.text}
            ready={deviceProgress.ready}
          />

          {context && (
            <GdprPayloadPanel
              context={context}
              onDevice={
                lastSourceRef.current === "device" &&
                (appState === "offer" || appState === "trail")
              }
            />
          )}

          {/* Background re-scan kill-switch */}
          <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-2.5 shadow-sm ring-1 ring-slate-100">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full transition-colors ${rescanPulse ? "animate-ping bg-emerald-400" : rescanEnabled ? "bg-emerald-400" : "bg-slate-300"}`}
              />
              <span className="text-xs font-semibold text-slate-700">
                Context re-scan
              </span>
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                every 60 s
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRescanEnabled((v) => !v)}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                rescanEnabled
                  ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                  : "bg-slate-100 text-slate-500 hover:bg-slate-200"
              }`}
            >
              {rescanEnabled ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-md px-4 py-6">
        {appState === "privacy" && (
          <>
            <OfferSkeleton />
            <PrivacyBanner onAccept={runDetectionFlow} />
          </>
        )}

        {appState === "loading" && <OfferSkeleton />}

        {appState === "streaming" && streamingDraft && (
          <StreamingOfferCard
            draft={streamingDraft}
            weather={context?.weather}
            onSource={lastSourceRef.current}
          />
        )}

        {appState === "streaming" && !streamingDraft && <OfferSkeleton />}

        {appState === "offer" && offer && (
          <>
            <OfferCard
              offer={offer}
              weather={context?.weather}
              eventSignal={context?.event_signal_active}
              onClaim={() => setAppState("checkout")}
              onDismiss={() => setAppState("no_offer")}
            />
            <button
              type="button"
              onClick={buildTrail}
              disabled={trailLoading}
              className="mx-auto mt-4 flex h-12 w-full max-w-sm items-center justify-center gap-2 rounded-2xl border-2 border-violet-300 bg-gradient-to-r from-violet-50 to-fuchsia-50 px-4 text-sm font-bold text-violet-700 shadow-sm transition hover:brightness-105 disabled:opacity-60"
            >
              {trailLoading ? (
                <>
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-violet-300 border-t-violet-700" />
                  Building your 15-min trail…
                </>
              ) : (
                <>
                  🚶 Show me a 15-min Stadt-Trail instead →
                </>
              )}
            </button>
          </>
        )}

        {appState === "trail" && trail && (
          <TrailCard
            trail={trail}
            onClaimStop={claimTrailStop}
            onDismiss={() => setAppState("no_offer")}
            onUseSingle={() => {
              setTrail(null)
              setAppState(offer ? "offer" : "no_offer")
            }}
          />
        )}

        {appState === "checkout" && offer && (
          <CheckoutScreen
            offer={offer}
            onBack={() =>
              setAppState(trail ? "trail" : offer ? "offer" : "no_offer")
            }
            onExpired={() => setAppState("no_offer")}
          />
        )}

        {appState === "no_offer" && <NoOfferState onRetry={runDetectionFlow} />}
        {appState === "error" && <ErrorState onRetry={runDetectionFlow} />}
      </div>
    </div>
  )
}

export default function WalletPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-6">
          <OfferSkeleton />
        </div>
      }
    >
      <WalletInner />
    </Suspense>
  )
}
