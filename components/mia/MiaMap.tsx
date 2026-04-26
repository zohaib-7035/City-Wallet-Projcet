"use client"

import { useRef, useEffect, useCallback } from "react"
import { setOptions, importLibrary } from "@googlemaps/js-api-loader"
import type { Merchant } from "@/lib/types"
import type { MiaPosition, SimOffer } from "@/lib/miaSim"
import { MIA_PATH } from "@/lib/miaPath"

function buildOsmEmbedUrl(lat: number, lon: number): string {
  const pad = 0.009
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lon - pad}%2C${lat - pad * 0.8}%2C${lon + pad}%2C${lat + pad * 0.8}&layer=mapnik&marker=${lat}%2C${lon}`
}

function statusColor(status: string): string {
  if (status === "quiet") return "#22c55e"
  if (status === "busy") return "#ef4444"
  return "#eab308"
}

interface Props {
  mia: MiaPosition
  merchants: Merchant[]
  firedOffers: SimOffer[]
  /** Use OSM fallback (no Google Maps API key) */
  forceOsm?: boolean
}

export default function MiaMap({ mia, merchants, firedOffers, forceOsm }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapObjRef = useRef<google.maps.Map | null>(null)
  const miaMarkerRef = useRef<google.maps.Marker | null>(null)
  const merchantMarkersRef = useRef<Map<string, google.maps.Marker>>(new Map())
  const pathPolylineRef = useRef<google.maps.Polyline | null>(null)
  const pulseCirclesRef = useRef<Map<string, google.maps.Circle>>(new Map())
  const initedRef = useRef(false)

  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  const useOsm = forceOsm || !key

  const syncMia = useCallback(() => {
    if (!mapObjRef.current || !window.google?.maps) return
    const pos = { lat: mia.lat, lng: mia.lon }
    miaMarkerRef.current?.setPosition(pos)
    mapObjRef.current.panTo(pos)
  }, [mia.lat, mia.lon])

  const syncPulses = useCallback(() => {
    if (!mapObjRef.current || !window.google?.maps) return
    for (const offer of firedOffers) {
      if (!pulseCirclesRef.current.has(offer.merchantId)) {
        const circle = new google.maps.Circle({
          center: { lat: offer.lat, lng: offer.lon },
          radius: 80,
          map: mapObjRef.current,
          strokeColor: "#9333ea",
          strokeOpacity: 0.8,
          strokeWeight: 2,
          fillColor: "#9333ea",
          fillOpacity: 0.12,
        })
        pulseCirclesRef.current.set(offer.merchantId, circle)
      }
    }
  }, [firedOffers])

  // Init Google Map once
  useEffect(() => {
    if (useOsm || initedRef.current) return
    let cancelled = false

    setOptions({ key: key!, v: "weekly" })
    importLibrary("maps")
      .then(() => {
        if (cancelled || !mapRef.current) return
        const center = { lat: mia.lat, lng: mia.lon }

        mapObjRef.current = new google.maps.Map(mapRef.current, {
          center,
          zoom: 16,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          zoomControl: false,
          styles: [
            { featureType: "poi", stylers: [{ visibility: "off" }] },
            { featureType: "transit", stylers: [{ visibility: "off" }] },
          ],
        })

        // Draw path polyline
        pathPolylineRef.current = new google.maps.Polyline({
          path: MIA_PATH.map((w) => ({ lat: w.lat, lng: w.lon })),
          geodesic: true,
          strokeColor: "#9333ea",
          strokeOpacity: 0,
          icons: [
            {
              icon: {
                path: "M 0,-1 0,1",
                strokeColor: "#9333ea",
                strokeOpacity: 0.5,
                scale: 3,
              },
              offset: "0",
              repeat: "10px",
            },
          ],
          map: mapObjRef.current,
        })

        // Merchant pins
        for (const m of merchants) {
          const marker = new google.maps.Marker({
            position: { lat: m.lat, lng: m.lon },
            map: mapObjRef.current,
            title: `${m.emoji} ${m.name} · ${m.demand.status}`,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: statusColor(m.demand.status),
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
            },
          })
          merchantMarkersRef.current.set(m.id, marker)
        }

        // Mia marker — bouncing pin
        miaMarkerRef.current = new google.maps.Marker({
          position: center,
          map: mapObjRef.current,
          title: "Mia",
          label: {
            text: "M",
            color: "#ffffff",
            fontWeight: "900",
            fontSize: "12px",
          },
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 14,
            fillColor: "#6366f1",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 3,
          },
          animation: google.maps.Animation.BOUNCE,
        })

        initedRef.current = true
      })
      .catch(() => {
        // fall through to OSM
      })

    return () => {
      cancelled = true
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useOsm, key])

  // Sync Mia position + pulse circles on every tick
  useEffect(() => {
    syncMia()
    syncPulses()
  }, [syncMia, syncPulses])

  if (useOsm) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-100 shadow-lg">
        <div className="bg-slate-800 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-white/70">
          Mia · OpenStreetMap fallback (add Google Maps key for full experience)
        </div>
        <iframe
          title="Mia walk — OpenStreetMap"
          src={buildOsmEmbedUrl(mia.lat, mia.lon)}
          className="h-80 w-full border-0"
          loading="lazy"
        />
        <div className="flex flex-wrap gap-3 border-t border-slate-100 bg-slate-50 px-3 py-2 text-[10px] text-slate-500">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-indigo-500" /> Mia
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-green-500" /> Quiet
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-yellow-500" /> Normal
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-purple-500" /> Offer fired
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 shadow-lg">
      <div className="flex items-center justify-between bg-slate-800 px-3 py-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-white/70">
          Live city map · Stuttgart Old Town
        </p>
        <div className="flex gap-3 text-[10px] text-white/60">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-indigo-400" /> Mia
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-green-400" /> Quiet
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-yellow-400" /> Normal
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-red-400" /> Busy
          </span>
        </div>
      </div>
      <div
        ref={mapRef}
        className="h-80 w-full bg-slate-200"
        role="img"
        aria-label="Mia's live walking route through Stuttgart"
      />
    </div>
  )
}
