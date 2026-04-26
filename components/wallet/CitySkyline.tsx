"use client"

import { useMemo } from "react"
import type { WeatherData, TimeData } from "@/lib/types"

interface Props {
  weather?: WeatherData | null
  time?: TimeData | null
}

function getSkyColors(hour: number): [string, string] {
  if (hour >= 5 && hour < 8)   return ["#f97316", "#fbbf24"]   // dawn
  if (hour >= 8 && hour < 11)  return ["#60a5fa", "#93c5fd"]   // morning
  if (hour >= 11 && hour < 15) return ["#3b82f6", "#7dd3fc"]   // day
  if (hour >= 15 && hour < 18) return ["#f59e0b", "#fb923c"]   // golden hour
  if (hour >= 18 && hour < 20) return ["#7c3aed", "#db2777"]   // dusk
  if (hour >= 20 && hour < 22) return ["#312e81", "#4c1d95"]   // evening
  return ["#0f172a", "#1e1b4b"]                                  // night
}

function getMoonX(hour: number): number {
  // moon arc: visible between 20:00 and 6:00 — map to 0-100%
  if (hour >= 20) return ((hour - 20) / 10) * 100
  if (hour < 6)   return ((hour + 4) / 10) * 100
  return -20
}

function getSunX(hour: number): number {
  if (hour < 6 || hour >= 20) return -20
  return ((hour - 6) / 14) * 100
}

function getSunY(hour: number): number {
  const t = (hour - 6) / 14
  return 50 - Math.sin(t * Math.PI) * 38
}

export default function CitySkyline({ weather, time }: Props) {
  const hour = time?.hour ?? 13
  const isRaining = weather?.is_raining ?? false
  const isCloudy =
    isRaining ||
    (weather?.main === "Clouds" || weather?.main === "Overcast")
  const isSnow = weather?.main === "Snow"
  const isNight = hour >= 20 || hour < 6

  const [skyTop, skyBot] = useMemo(() => getSkyColors(hour), [hour])
  const sunX = getSunX(hour)
  const sunY = getSunY(hour)
  const moonX = getMoonX(hour)

  // Deterministic raindrops
  const drops = useMemo(() => {
    if (!isRaining && !isSnow) return []
    return Array.from({ length: 28 }, (_, i) => ({
      x: (i * 37 + 11) % 100,
      delay: (i * 0.13) % 1.2,
      dur: isSnow ? 2.5 + (i % 4) * 0.4 : 0.6 + (i % 3) * 0.15,
    }))
  }, [isRaining, isSnow])

  // Star positions for night
  const stars = useMemo(() => {
    if (!isNight) return []
    return Array.from({ length: 20 }, (_, i) => ({
      x: (i * 47 + 5) % 100,
      y: (i * 23 + 3) % 40,
      r: 0.4 + (i % 3) * 0.3,
    }))
  }, [isNight])

  return (
    <div className="pointer-events-none relative w-full overflow-hidden rounded-3xl" style={{ height: 120 }}>
      <svg
        viewBox="0 0 400 120"
        preserveAspectRatio="xMidYMax meet"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBot} />
          </linearGradient>
          <radialGradient id="sun-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
          </radialGradient>
          <filter id="blur-sm">
            <feGaussianBlur stdDeviation="1.5" />
          </filter>
        </defs>

        {/* Sky */}
        <rect width="400" height="120" fill="url(#sky)" />

        {/* Stars */}
        {stars.map((s, i) => (
          <circle key={i} cx={s.x * 4} cy={s.y * 1.2} r={s.r} fill="white" opacity={0.7 + (i % 3) * 0.1}>
            <animate attributeName="opacity" values="0.7;1;0.7" dur={`${1.5 + i * 0.2}s`} repeatCount="indefinite" />
          </circle>
        ))}

        {/* Sun */}
        {sunX >= 0 && (
          <g>
            <circle cx={sunX * 4} cy={sunY * 1.2} r={18} fill="#fde68a" filter="url(#blur-sm)" opacity={0.55} />
            <circle cx={sunX * 4} cy={sunY * 1.2} r={9} fill="#fbbf24" />
          </g>
        )}

        {/* Moon */}
        {isNight && moonX >= 0 && (
          <g>
            <circle cx={moonX * 4} cy={22} r={11} fill="#e2e8f0" />
            <circle cx={moonX * 4 + 5} cy={20} r={9} fill={skyTop} />
          </g>
        )}

        {/* Clouds */}
        {isCloudy && (
          <g opacity={0.82}>
            <ellipse cx={80} cy={28} rx={34} ry={14} fill="#e2e8f0">
              <animateTransform attributeName="transform" type="translate" values="0,0;6,0;0,0" dur="9s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx={260} cy={22} rx={42} ry={16} fill="#cbd5e1">
              <animateTransform attributeName="transform" type="translate" values="0,0;-8,0;0,0" dur="13s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx={350} cy={34} rx={28} ry={11} fill="#e2e8f0">
              <animateTransform attributeName="transform" type="translate" values="0,0;4,0;0,0" dur="11s" repeatCount="indefinite" />
            </ellipse>
          </g>
        )}

        {/* Rain / Snow drops */}
        {drops.map((d, i) =>
          isSnow ? (
            <circle key={i} cx={d.x * 4} cy={0} r={1.3} fill="white" opacity={0.8}>
              <animate attributeName="cy" values={`${-5};${115}`} dur={`${d.dur}s`} begin={`${d.delay}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.8;0.3;0.8" dur={`${d.dur}s`} begin={`${d.delay}s`} repeatCount="indefinite" />
            </circle>
          ) : (
            <line key={i} x1={d.x * 4} y1={0} x2={d.x * 4 - 2} y2={10} stroke="rgba(147,197,253,0.75)" strokeWidth={1.2}>
              <animate attributeName="y1" values={`${-5};${115}`} dur={`${d.dur}s`} begin={`${d.delay}s`} repeatCount="indefinite" />
              <animate attributeName="y2" values={`5};${125}`} dur={`${d.dur}s`} begin={`${d.delay}s`} repeatCount="indefinite" />
            </line>
          )
        )}

        {/* === Stuttgart silhouette === */}
        {/* Schillerplatz / city ground layer */}
        <rect x={0} y={85} width={400} height={35} fill="#1e293b" />

        {/* Left cluster — Stiftskirche */}
        <rect x={18} y={55} width={8} height={30} fill="#334155" />    {/* left tower */}
        <polygon points="22,40 14,56 30,56" fill="#475569" />            {/* spire */}
        <rect x={28} y={62} width={24} height={23} fill="#334155" />    {/* nave */}
        <rect x={50} y={52} width={8} height={33} fill="#334155" />    {/* right tower */}
        <polygon points="54,38 46,53 62,53" fill="#475569" />

        {/* Schlossplatz building */}
        <rect x={72} y={64} width={50} height={21} fill="#3b4a5a" />
        <rect x={80} y={56} width={8} height={8} fill="#3b4a5a" />
        <rect x={106} y={58} width={8} height={6} fill="#3b4a5a" />
        {/* windows */}
        {[79, 87, 96, 105, 113].map((x) => (
          <rect key={x} x={x} y={68} width={4} height={5} fill={isNight ? "#fde68a" : "#93c5fd"} opacity={isNight ? 0.9 : 0.4} />
        ))}

        {/* Mid — Königsbau / retail block */}
        <rect x={136} y={58} width={60} height={27} fill="#2d3748" />
        <rect x={148} y={50} width={12} height={8} fill="#2d3748" />
        {[142, 152, 162, 172, 182].map((x) => (
          <rect key={x} x={x} y={62} width={5} height={6} fill={isNight ? "#fde68a" : "#7dd3fc"} opacity={isNight ? 0.85 : 0.35} />
        ))}

        {/* Tall office tower */}
        <rect x={208} y={30} width={22} height={55} fill="#1e293b" />
        <rect x={210} y={28} width={18} height={5} fill="#0f172a" />
        {[211, 217, 223].map((x) =>
          [36, 44, 52, 60, 68].map((y) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={3} height={4} fill={isNight ? "#fde68a" : "#bae6fd"} opacity={isNight ? 0.8 : 0.3} />
          ))
        )}

        {/* TV Tower (Fernsehturm) — Stuttgart landmark */}
        <rect x={243} y={14} width={5} height={71} fill="#374151" />   {/* mast */}
        <ellipse cx={245} cy={46} rx={13} ry={9} fill="#4b5563" />     {/* observation deck */}
        <rect x={241} y={42} width={8} height={12} fill="#374151" />
        <rect x={244} y={10} width={2} height={10} fill="#6b7280" />   {/* antenna */}
        {/* blinking light on top */}
        <circle cx={245} cy={10} r={2} fill="#ef4444" opacity={0.9}>
          <animate attributeName="opacity" values="0.9;0.2;0.9" dur="1.2s" repeatCount="indefinite" />
        </circle>
        {/* deck windows */}
        {[-8, -4, 0, 4, 8].map((dx) => (
          <rect key={dx} x={245 + dx - 1} y={44} width={2} height={3} fill={isNight ? "#fde68a" : "#93c5fd"} opacity={0.9} />
        ))}

        {/* Right cluster — Wilhelmspalais */}
        <rect x={270} y={60} width={55} height={25} fill="#2d3748" />
        <rect x={282} y={52} width={12} height={8} fill="#2d3748" />
        <rect x={302} y={55} width={10} height={5} fill="#2d3748" />
        {[275, 283, 292, 301, 310, 318].map((x) => (
          <rect key={x} x={x} y={64} width={4} height={5} fill={isNight ? "#fde68a" : "#93c5fd"} opacity={isNight ? 0.85 : 0.35} />
        ))}

        {/* Far right — modern glass block */}
        <rect x={338} y={45} width={30} height={40} fill="#1e293b" />
        {[340, 348, 356, 362].map((x) =>
          [50, 58, 66, 74].map((y) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={5} height={5} fill={isNight ? "#fde68a" : "#7dd3fc"} opacity={isNight ? 0.75 : 0.28} />
          ))
        )}

        {/* Street layer — slight glow on rainy night */}
        {isRaining && isNight && (
          <ellipse cx={200} cy={108} rx={180} ry={8} fill="rgba(99,102,241,0.15)" />
        )}
      </svg>

      {/* Frosted bottom edge — blends into the page */}
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-brand-bg to-transparent" />
    </div>
  )
}
