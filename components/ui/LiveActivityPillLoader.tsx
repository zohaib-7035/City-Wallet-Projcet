"use client"

import dynamic from "next/dynamic"

const LiveActivityPill = dynamic(
  () => import("@/components/ui/LiveActivityPill"),
  { ssr: false }
)

export default function LiveActivityPillLoader() {
  return <LiveActivityPill />
}
