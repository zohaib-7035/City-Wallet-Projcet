"use client"

export default function OfferSkeleton() {
  return (
    <div className="mx-auto w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl">
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 animate-pulse rounded-full bg-slate-200" />
          <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="h-4 w-4 animate-pulse rounded bg-slate-200" />
      </div>
      <div className="h-32 animate-pulse bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200" />
      <div className="space-y-3 p-5">
        <div className="h-7 w-3/4 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
        <div className="flex items-center gap-3 pt-2">
          <div className="h-7 w-20 animate-pulse rounded-full bg-slate-200" />
          <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
        </div>
        <div className="h-14 w-full animate-pulse rounded-2xl bg-slate-200" />
        <p className="pt-1 text-center text-xs text-slate-400">
          Generating an offer for this moment…
        </p>
      </div>
    </div>
  )
}
