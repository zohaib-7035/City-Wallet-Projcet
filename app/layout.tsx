import type { Metadata, Viewport } from "next"
import { Suspense } from "react"
import "./globals.css"
import TopNav from "@/components/layout/TopNav"
import BottomNav from "@/components/layout/BottomNav"
import PWARegister from "@/components/pwa/PWARegister"

export const metadata: Metadata = {
  title: "City Wallet · Hyperpersonalized offers, anywhere",
  description:
    "AI-powered offers generated for this exact moment — not a coupon app. Built for the DSV-Gruppe + MIT Hacknation challenge.",
  manifest: "/manifest.json",
  applicationName: "City Wallet",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "City Wallet",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1a1a2e",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-brand-bg font-sans text-slate-900 antialiased">
        <Suspense
          fallback={
            <header className="sticky top-0 z-40 h-14 w-full border-b border-slate-200/70 bg-white" />
          }
        >
          <TopNav />
        </Suspense>
        <main className="pb-20 md:pb-0">{children}</main>
        <Suspense fallback={null}>
          <BottomNav />
        </Suspense>
        <PWARegister />
      </body>
    </html>
  )
}
