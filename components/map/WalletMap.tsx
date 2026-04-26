"use client"

import { useRef, useEffect, useState, useCallback } from "react"
import { setOptions, importLibrary } from "@googlemaps/js-api-loader"
import type { MerchantStatus } from "@/lib/types"

export interface MapPin {
  id: string
  lat: number
  lng: number
  title: string
  status: MerchantStatus
}

interface Props {
  lat: number
  lng: number
  /** User / geo center label */
  label?: string
  /** Demand radar — quiet / normal / busy merchants */
  pins?: MapPin[]
  /** Optional walking route between trail stops (lat/lng pairs in order) */
  route?: { lat: number; lng: number }[]
}

function buildOsmEmbedUrl(lat: number, lon: number): string {
  const pad = 0.012
  const minLon = lon - pad
  const minLat = lat - pad * 0.8
  const maxLon = lon + pad
  const maxLat = lat + pad * 0.8
  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=mapnik&marker=${lat}%2C${lon}`
}

function statusColor(s: MerchantStatus): string {
  if (s === "quiet") return "#22c55e"
  if (s === "busy") return "#ef4444"
  return "#eab308"
}

export default function WalletMap({
  lat,
  lng,
  label,
  pins = [],
  route,
}: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapObjRef = useRef<google.maps.Map | null>(null)
  const userMarkerRef = useRef<google.maps.Marker | null>(null)
  const merchantMarkersRef = useRef<google.maps.Marker[]>([])
  const routePolylineRef = useRef<google.maps.Polyline | null>(null)
  const pinDataRef = useRef<MapPin[]>(pins)
  const routeDataRef = useRef<{ lat: number; lng: number }[] | undefined>(route)
  const initedRef = useRef(false)

  pinDataRef.current = pins
  routeDataRef.current = route

  const [ui, setUi] = useState<{
    kind: "google" | "osm" | "loading"
    message?: string
  }>({ kind: "loading" })

  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  const goOsm = useCallback((message?: string) => {
    setUi((prev) => ({ kind: "osm", message: message ?? prev.message }))
  }, [])

  const centerLat = Number.isFinite(lat) ? lat : 48.7758
  const centerLng = Number.isFinite(lng) ? lng : 9.1829

  const syncGooglePins = useCallback(() => {
    if (!mapObjRef.current || !window.google?.maps) return
    for (const m of merchantMarkersRef.current) {
      m.setMap(null)
    }
    merchantMarkersRef.current = []

    const map = mapObjRef.current
    const list = pinDataRef.current
    for (const p of list) {
      const mk = new google.maps.Marker({
        position: { lat: p.lat, lng: p.lng },
        map,
        title: `${p.title} · ${p.status}`,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: statusColor(p.status),
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2,
        },
      })
      merchantMarkersRef.current.push(mk)
    }

    if (userMarkerRef.current) {
      userMarkerRef.current.setPosition({ lat: centerLat, lng: centerLng })
    }

    // Sync route polyline (Stadt-Trail)
    if (routePolylineRef.current) {
      routePolylineRef.current.setMap(null)
      routePolylineRef.current = null
    }
    const r = routeDataRef.current
    if (r && r.length >= 2) {
      routePolylineRef.current = new google.maps.Polyline({
        path: r,
        geodesic: true,
        strokeColor: "#9333ea",
        strokeOpacity: 0,
        icons: [
          {
            icon: {
              path: "M 0,-1 0,1",
              strokeColor: "#9333ea",
              strokeOpacity: 1,
              scale: 4,
            },
            offset: "0",
            repeat: "12px",
          },
        ],
        map,
      })
    }
  }, [centerLat, centerLng])

  useEffect(() => {
    if (!key) return

    let cancelled = false

    setOptions({ key, v: "weekly" })

    importLibrary("maps")
      .then(() => {
        if (cancelled || !mapRef.current) return
        const center = { lat: centerLat, lng: centerLng }
        try {
          if (!initedRef.current) {
            mapObjRef.current = new google.maps.Map(mapRef.current, {
              center,
              zoom: 15,
              mapTypeControl: false,
              streetViewControl: false,
              fullscreenControl: false,
              zoomControl: true,
            })
            userMarkerRef.current = new google.maps.Marker({
              position: center,
              map: mapObjRef.current,
              title: label ?? "Approximate area",
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: 10,
                fillColor: "#3b82f6",
                fillOpacity: 1,
                strokeColor: "#ffffff",
                strokeWeight: 2,
              },
            })
            initedRef.current = true
          } else {
            mapObjRef.current?.setCenter(center)
            userMarkerRef.current?.setPosition(center)
          }
          syncGooglePins()
          setUi({ kind: "google" })
        } catch (e: unknown) {
          goOsm(e instanceof Error ? e.message : "Could not start Google Map")
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          goOsm(
            e instanceof Error
              ? e.message
              : "Google Maps script failed to load"
          )
        }
      })

    return () => {
      cancelled = true
    }
  }, [key, centerLat, centerLng, label, goOsm, syncGooglePins])

  useEffect(() => {
    if (!initedRef.current || !mapObjRef.current) return
    const c = { lat: centerLat, lng: centerLng }
    mapObjRef.current.setCenter(c)
    userMarkerRef.current?.setPosition(c)
    syncGooglePins()
  }, [centerLat, centerLng, pins, route, syncGooglePins])

  const legend = (
    <div className="flex flex-wrap gap-3 border-t border-slate-100 px-3 py-2 text-[10px] text-slate-500">
      <span className="flex items-center gap-1">
        <span className="h-2 w-2 rounded-full bg-blue-500" /> You (approx.)
      </span>
      <span className="flex items-center gap-1">
        <span className="h-2 w-2 rounded-full bg-green-500" /> Quiet
      </span>
      <span className="flex items-center gap-1">
        <span className="h-2 w-2 rounded-full bg-yellow-500" /> Normal
      </span>
      <span className="flex items-center gap-1">
        <span className="h-2 w-2 rounded-full bg-red-500" /> Busy
      </span>
    </div>
  )

  if (!key) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-100 shadow-sm">
        <div className="bg-slate-100 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          📍 Your area (OpenStreetMap)
        </div>
        <iframe
          title="Map preview"
          src={buildOsmEmbedUrl(centerLat, centerLng)}
          className="h-64 w-full border-0"
          loading="lazy"
        />
        {pins.length > 0 && legend}
      </div>
    )
  }

  const showOsm = ui.kind === "osm"
  const showGoogle = ui.kind === "google" || ui.kind === "loading"

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 px-3 py-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          📍 Demand radar ·{" "}
          {showOsm
            ? "OpenStreetMap"
            : ui.kind === "loading"
              ? "Map"
              : "Google Maps"}
        </p>
        {key && !showOsm && (
          <button
            type="button"
            onClick={() => goOsm("Switched to OpenStreetMap.")}
            className="text-[10px] font-bold uppercase tracking-wide text-blue-600 hover:underline"
          >
            Use OSM instead
          </button>
        )}
      </div>

      {ui.message && showOsm && (
        <p className="border-b border-slate-100 bg-slate-50 px-3 py-2 text-[11px] leading-snug text-slate-600">
          {ui.message}
        </p>
      )}

      <div className="relative h-64 w-full">
        {showGoogle && (
          <>
            <div
              ref={mapRef}
              className="absolute inset-0 h-full w-full min-h-0 min-w-0 bg-slate-200"
              role="img"
              aria-label="Map centered on your approximate location"
            />
            {ui.kind === "loading" && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-200/90 text-xs font-medium text-slate-600">
                Loading map…
              </div>
            )}
          </>
        )}

        {showOsm && (
          <iframe
            title="Map preview (OpenStreetMap)"
            src={buildOsmEmbedUrl(centerLat, centerLng)}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </div>

      {pins.length > 0 && legend}

      {ui.kind === "google" && (
        <p className="border-t border-slate-100 px-3 py-2 text-[10px] leading-relaxed text-slate-500">
          Grey / blank? Enable{" "}
          <span className="font-mono">Maps JavaScript API</span>, add billing,
          and set this key&apos;s referrers to{" "}
          <span className="font-mono">http://localhost:3000/*</span> (and
          prod). Or{" "}
          <button
            type="button"
            className="font-semibold text-blue-600 hover:underline"
            onClick={() => goOsm("OpenStreetMap (no Google billing).")}
          >
            use OpenStreetMap
          </button>
        </p>
      )}
    </div>
  )
}
