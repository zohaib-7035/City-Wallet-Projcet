"use client"

import { useEffect } from "react"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("City Wallet error:", error)
  }, [error])

  return (
    <div className="mx-auto max-w-md px-6 py-20 text-center">
      <p className="text-4xl" aria-hidden>
        ⚠️
      </p>
      <h1 className="mt-4 text-2xl font-black text-slate-900">
        Something went wrong
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        {error.message || "An unexpected error occurred while loading the app."}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:brightness-110"
        >
          Try again
        </button>
        <a
          href="/"
          className="rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          Home
        </a>
      </div>
    </div>
  )
}
