"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import LangToggle from "@/components/ui/LangToggle"

const links = [
  { href: "/wallet", label: "Wallet", live: false },
  { href: "/mia", label: "Mia Live", live: true },
  { href: "/merchant", label: "Merchant", live: false },
  { href: "/demo", label: "Demo", live: false },
  { href: "/pitch", label: "Judges", live: false },
  { href: "/privacy", label: "Privacy", live: false },
]

export default function TopNav() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-md">
            <span className="text-lg">◎</span>
          </span>
          <span className="font-black tracking-tight text-slate-900">
            City Wallet
          </span>
          <span className="ml-2 hidden rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:inline">
            Stuttgart
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => {
              const active = pathname?.startsWith(l.href)
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition " +
                    (active
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")
                  }
                >
                  {l.live && (
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
                    </span>
                  )}
                  {l.label}
                </Link>
              )
            })}
          </nav>
          <LangToggle />
        </div>
      </div>
    </header>
  )
}
