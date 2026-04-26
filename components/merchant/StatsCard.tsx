"use client"

interface Props {
  label: string
  value: string
  delta?: string
  accent?: "blue" | "green" | "amber" | "violet"
}

const ACCENT: Record<NonNullable<Props["accent"]>, string> = {
  blue: "from-blue-50 to-white text-blue-700 ring-blue-100",
  green: "from-emerald-50 to-white text-emerald-700 ring-emerald-100",
  amber: "from-amber-50 to-white text-amber-700 ring-amber-100",
  violet: "from-violet-50 to-white text-violet-700 ring-violet-100",
}

export default function StatsCard({
  label,
  value,
  delta,
  accent = "blue",
}: Props) {
  return (
    <div
      className={`flex min-h-[110px] flex-col justify-between rounded-2xl bg-gradient-to-b p-4 shadow-sm ring-1 ${ACCENT[accent]}`}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <div>
        <p className="text-3xl font-black text-slate-900">{value}</p>
        {delta && (
          <p className="mt-0.5 text-xs font-semibold opacity-80">{delta}</p>
        )}
      </div>
    </div>
  )
}
