"use client"

import type { GeneratedOffer } from "./types"

/** Request notification permission on first use — called at consent time. */
export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false
  if (Notification.permission === "granted") return true
  if (Notification.permission === "denied") return false
  const result = await Notification.requestPermission()
  return result === "granted"
}

/** Fire a browser push notification for a new offer. */
export function notifyOffer(offer: GeneratedOffer): void {
  if (typeof window === "undefined" || !("Notification" in window)) return
  if (Notification.permission !== "granted") return

  const title = `${offer.merchant_emoji} ${offer.discount_percent}% off — ${offer.merchant_name}`
  const body = `${offer.offer_title}\n${offer.distance_meters}m away · ${offer.urgency_text}`

  try {
    const n = new Notification(title, {
      body,
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      tag: `city-wallet-offer-${offer.offer_id}`,
      requireInteraction: false,
      silent: false,
    })
    // Auto-close after 8 seconds
    setTimeout(() => n.close(), 8000)
  } catch {
    // Notifications blocked or not supported — silent fail
  }
}
