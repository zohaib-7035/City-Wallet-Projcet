"use client"

import { useEffect, useState } from "react"
import { readLang, writeLang, type Lang } from "@/lib/i18n"

const DE_FLAG = "🇩🇪"
const EN_FLAG = "🇬🇧"

export default function LangToggle() {
  const [lang, setLang] = useState<Lang>("en")

  useEffect(() => {
    setLang(readLang())
  }, [])

  const toggle = () => {
    const next: Lang = lang === "en" ? "de" : "en"
    setLang(next)
    writeLang(next)
    // Fire a custom event so all components that subscribe can re-render
    window.dispatchEvent(new CustomEvent("cwallet-lang-change", { detail: next }))
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title={lang === "en" ? "Auf Deutsch wechseln" : "Switch to English"}
      className="flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
    >
      <span>{lang === "en" ? DE_FLAG : EN_FLAG}</span>
      <span>{lang === "en" ? "DE" : "EN"}</span>
    </button>
  )
}
