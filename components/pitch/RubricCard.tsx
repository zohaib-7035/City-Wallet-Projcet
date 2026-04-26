import Link from "next/link"

export type RubricStatus = "done" | "bonus" | "partial"

export interface RubricItem {
  id: string
  criterion: string
  evidence: string
  link?: string
  linkLabel?: string
  status: RubricStatus
}

function StatusBadge({ status }: { status: RubricStatus }) {
  if (status === "done")
    return (
      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
        Done
      </span>
    )
  if (status === "bonus")
    return (
      <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-700">
        Bonus
      </span>
    )
  return (
    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">
      Partial
    </span>
  )
}

export default function RubricCard({ item }: { item: RubricItem }) {
  return (
    <div className="flex gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <div className="mt-0.5 shrink-0">
        {item.status === "done" || item.status === "bonus" ? (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] text-white">
            ✓
          </span>
        ) : (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[10px] text-white">
            ~
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-bold text-slate-900">{item.criterion}</p>
          <StatusBadge status={item.status} />
        </div>
        <p className="mt-0.5 text-[12px] leading-relaxed text-slate-600">
          {item.evidence}
        </p>
        {item.link && (
          <Link
            href={item.link}
            className="mt-1 inline-block text-[11px] font-semibold text-violet-600 hover:underline"
          >
            {item.linkLabel ?? item.link}
          </Link>
        )}
      </div>
    </div>
  )
}
