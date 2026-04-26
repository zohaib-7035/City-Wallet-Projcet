"use client"

import Link from "next/link"

export type WalletFlowState =
  | "privacy"
  | "loading"
  | "offer"
  | "trail"
  | "checkout"
  | "no_offer"
  | "error"

const QUICK: { href: string; label: string; emoji: string }[] = [
  { href: "/", label: "Home", emoji: "⌂" },
  { href: "/wallet", label: "Wallet", emoji: "🏠" },
  { href: "/merchant", label: "Merchant", emoji: "🏪" },
  { href: "/demo", label: "Demo", emoji: "🎬" },
  { href: "/privacy", label: "Privacy", emoji: "🔒" },
]

function stepFromState(s: WalletFlowState): 1 | 2 | 3 {
  if (s === "checkout") return 3
  if (s === "offer" || s === "trail") return 2
  if (s === "loading" || s === "privacy") return 1
  if (s === "no_offer" || s === "error") return 1
  return 1
}

interface Props {
  appState: WalletFlowState
  /** Shown on offer + checkout so users see the path after “Claim” */
  showSteps: boolean
}

export default function WalletStepNav({ appState, showSteps }: Props) {
  const current = stepFromState(appState)

  return (
    <div className="sticky top-14 z-30 mx-auto w-full max-w-md border-b border-slate-200/60 bg-slate-50/95 px-3 py-2 backdrop-blur supports-[backdrop-filter]:bg-slate-50/80">
      <div className="mb-2 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/90 p-1.5 shadow-sm [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {QUICK.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="shrink-0 rounded-xl px-3 py-2 text-center text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <span className="mr-1" aria-hidden>
              {l.emoji}
            </span>
            {l.label}
          </Link>
        ))}
      </div>

      {showSteps && appState !== "privacy" && (
        <nav
          className="mb-3 flex items-center justify-between gap-1 rounded-2xl bg-slate-900 px-2 py-2 text-white"
          aria-label="Wallet flow steps"
        >
          {(
            [
              { n: 1 as const, t: "Sense" },
              { n: 2 as const, t: "Offer" },
              { n: 3 as const, t: "Redeem" },
            ] as const
          ).map((step) => {
            const active = current === step.n
            const done = current > step.n
            return (
              <div
                key={step.n}
                className={
                  "flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-center text-[10px] font-bold uppercase tracking-wide sm:text-xs " +
                  (active
                    ? "bg-white text-slate-900"
                    : done
                      ? "text-emerald-300"
                      : "text-slate-400")
                }
              >
                <span
                  className={
                    "grid h-6 w-6 place-items-center rounded-full text-xs " +
                    (active
                      ? "bg-slate-900 text-white"
                      : done
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-700 text-slate-300")
                  }
                >
                  {done && !active ? "✓" : step.n}
                </span>
                <span>{step.t}</span>
              </div>
            )
          })}
        </nav>
      )}
    </div>
  )
}
