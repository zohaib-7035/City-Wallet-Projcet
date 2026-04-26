"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const items = [
  { href: "/wallet", label: "Wallet", icon: "🏠" },
  { href: "/merchant", label: "Merchant", icon: "🏪" },
  { href: "/demo", label: "Demo", icon: "🎬" },
  { href: "/privacy", label: "Privacy", icon: "🔒" },
]

export default function BottomNav() {
  const pathname = usePathname()
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
      <ul className="mx-auto flex max-w-md items-stretch justify-between px-2 py-1">
        {items.map((it) => {
          const active = pathname?.startsWith(it.href)
          return (
            <li key={it.href} className="flex-1">
              <Link
                href={it.href}
                className={
                  "flex flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-[11px] font-medium transition " +
                  (active
                    ? "text-slate-900"
                    : "text-slate-400 hover:text-slate-700")
                }
              >
                <span className="text-lg leading-none">{it.icon}</span>
                <span>{it.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
