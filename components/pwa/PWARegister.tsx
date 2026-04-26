"use client"

import { useEffect, useState } from "react"

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

export default function PWARegister() {
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null)
  const [hidden, setHidden] = useState(false)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return
    if (!("serviceWorker" in navigator)) return

    const url = "/sw.js"
    navigator.serviceWorker
      .register(url, { scope: "/" })
      .catch((err) => console.warn("[pwa] sw register failed", err))

    const onInstall = (e: Event) => {
      e.preventDefault()
      setInstallEvent(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setInstalled(true)
      setInstallEvent(null)
    }

    window.addEventListener("beforeinstallprompt", onInstall)
    window.addEventListener("appinstalled", onInstalled)

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true)
    }

    try {
      const dismissed = window.localStorage.getItem("cwallet_pwa_dismissed")
      if (dismissed === "1") setHidden(true)
    } catch {
      // ignore
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onInstall)
      window.removeEventListener("appinstalled", onInstalled)
    }
  }, [])

  async function handleInstall() {
    if (!installEvent) return
    await installEvent.prompt()
    await installEvent.userChoice
    setInstallEvent(null)
  }

  function handleDismiss() {
    setHidden(true)
    try {
      window.localStorage.setItem("cwallet_pwa_dismissed", "1")
    } catch {
      // ignore
    }
  }

  if (installed || hidden || !installEvent) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center px-3">
      <div className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/95 p-3 text-white shadow-2xl backdrop-blur">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-lg shadow-md">
          ◎
        </div>
        <div className="flex-1 leading-tight">
          <p className="text-[13px] font-bold">Install City Wallet</p>
          <p className="text-[11px] text-white/70">
            Works offline · last context cached locally
          </p>
        </div>
        <button
          type="button"
          onClick={handleInstall}
          className="rounded-xl bg-white px-3 py-2 text-[12px] font-bold text-slate-900 transition hover:brightness-110"
        >
          Install
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install prompt"
          className="rounded-full p-1 text-white/60 hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
