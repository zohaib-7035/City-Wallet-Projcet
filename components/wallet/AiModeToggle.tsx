"use client"

import { useEffect, useState } from "react"
import { isWebGPUAvailable } from "@/lib/onDeviceLLM"

export type AiMode = "cloud" | "device"

const STORAGE_KEY = "cwallet_ai_mode_v1"

interface Props {
  value: AiMode
  onChange: (m: AiMode) => void
  deviceReady: boolean
}

export function readStoredMode(): AiMode {
  if (typeof window === "undefined") return "cloud"
  const v = window.localStorage.getItem(STORAGE_KEY)
  return v === "device" ? "device" : "cloud"
}

export function writeStoredMode(m: AiMode): void {
  if (typeof window === "undefined") return
  window.localStorage.setItem(STORAGE_KEY, m)
}

export default function AiModeToggle({
  value,
  onChange,
  deviceReady,
}: Props) {
  const [supported, setSupported] = useState(true)

  useEffect(() => {
    setSupported(isWebGPUAvailable())
  }, [])

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
            AI Engine
          </p>
          <p className="text-[11px] text-slate-500">
            {value === "device"
              ? "Inference runs in your browser. Nothing leaves the device."
              : "Inference runs in the cloud (Gemini)."}
          </p>
        </div>
        {!supported && (
          <span className="rounded bg-amber-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-amber-700">
            WebGPU N/A
          </span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChange("cloud")}
          className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition ${
            value === "cloud"
              ? "border-sky-400 bg-sky-50 ring-2 ring-sky-200"
              : "border-slate-200 hover:bg-slate-50"
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-widest text-sky-700">
            ☁️ Cloud
          </span>
          <span className="text-[10px] text-slate-500">
            Gemini 1.5 Flash · richer copy
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChange("device")}
          disabled={!supported}
          className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition disabled:opacity-50 ${
            value === "device"
              ? "border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200"
              : "border-slate-200 hover:bg-slate-50"
          }`}
        >
          <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-emerald-700">
            🔒 On-device
            {value === "device" && deviceReady && (
              <span className="rounded bg-emerald-200 px-1 text-[8px] text-emerald-900">
                READY
              </span>
            )}
          </span>
          <span className="text-[10px] text-slate-500">
            SmolLM2-360M · GDPR by design
          </span>
        </button>
      </div>
    </div>
  )
}
