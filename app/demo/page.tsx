"use client"

import { useState } from "react"
import DemoOrchestrator from "@/components/demo/DemoOrchestrator"
import AutoPilot from "@/components/demo/AutoPilot"

export default function DemoPage() {
  const [tab, setTab] = useState<"manual" | "auto">("manual")

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      {/* Tab switcher */}
      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => setTab("manual")}
          className={`rounded-2xl px-4 py-2 text-sm font-bold transition ${
            tab === "manual"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Manual demo
        </button>
        <button
          type="button"
          onClick={() => setTab("auto")}
          className={`rounded-2xl px-4 py-2 text-sm font-bold transition ${
            tab === "auto"
              ? "bg-violet-600 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Auto-pilot (record this)
        </button>
      </div>

      {tab === "manual" ? (
        <DemoOrchestrator />
      ) : (
        <AutoPilot lang="en" />
      )}
    </div>
  )
}
