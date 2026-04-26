"use client"

import { useEffect, useState } from "react"

interface Props {
  expiresAt: number
  onExpire?: () => void
  className?: string
}

function format(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
}

export default function CountdownTimer({
  expiresAt,
  onExpire,
  className,
}: Props) {
  const [remaining, setRemaining] = useState<number>(() =>
    Math.max(0, Math.floor((expiresAt - Date.now()) / 1000))
  )

  useEffect(() => {
    const tick = () => {
      const next = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000))
      setRemaining(next)
      if (next <= 0) onExpire?.()
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [expiresAt, onExpire])

  let tone = "text-slate-400"
  if (remaining <= 60 * 5) tone = "text-red-600 font-bold animate-pulse"
  else if (remaining <= 60 * 10) tone = "text-yellow-600 font-semibold"

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-sm tabular-nums ${tone} ${className ?? ""}`}
    >
      <span aria-hidden>⏱️</span>
      {format(remaining)} remaining
    </span>
  )
}
