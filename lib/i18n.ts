"use client"

export type Lang = "en" | "de"

const STORAGE_KEY = "cwallet_lang_v1"

export function readLang(): Lang {
  if (typeof window === "undefined") return "en"
  return (window.localStorage.getItem(STORAGE_KEY) as Lang) ?? "en"
}

export function writeLang(l: Lang): void {
  if (typeof window === "undefined") return
  window.localStorage.setItem(STORAGE_KEY, l)
}

export const T = {
  en: {
    offerReady: "Your Offer is Ready!",
    claimCheckout: "Claim & open checkout →",
    whyThisOffer: "Why this offer?",
    navigateMap: "Navigate in Google Maps",
    trailBtn: "🚶 Show me a 15-min Stadt-Trail instead →",
    gdprTitle: "GDPR · What left your device?",
    aiEngine: "AI Engine",
    cloudLabel: "☁️ Cloud",
    deviceLabel: "🔒 On-device",
    merchantDash: "Merchant dashboard",
    privacyTitle: "🔒 Privacy First",
    accept: "Got it, continue →",
    dismiss: "Dismiss offer",
    rescan: "Re-scan",
    noOffer: "No offer for this moment.",
    noOfferSub: "Nothing nearby is in a quiet period right now. Check back soon.",
    stepSense: "Sense",
    stepOffer: "Offer",
    stepRedeem: "Redeem",
    buildingTrail: "Building your 15-min trail…",
    paymentComplete: "Payment complete (simulated)",
    cashbackCredit: "Cashback credited",
    localImpact: "Your local impact",
    payoneFeed: "Payone live feed",
    offerHistory: "Recent offers",
  },
  de: {
    offerReady: "Ihr Angebot ist bereit!",
    claimCheckout: "Einlösen & zur Kasse →",
    whyThisOffer: "Warum dieses Angebot?",
    navigateMap: "In Google Maps navigieren",
    trailBtn: "🚶 Zeig mir eine 15-Min. Stadt-Tour →",
    gdprTitle: "DSGVO · Was Ihr Gerät verlassen hat?",
    aiEngine: "KI-Engine",
    cloudLabel: "☁️ Cloud",
    deviceLabel: "🔒 Auf dem Gerät",
    merchantDash: "Händler-Dashboard",
    privacyTitle: "🔒 Datenschutz zuerst",
    accept: "Verstanden, weiter →",
    dismiss: "Angebot ablehnen",
    rescan: "Erneut suchen",
    noOffer: "Kein Angebot für diesen Moment.",
    noOfferSub: "Aktuell gibt es keine stillen Händler in der Nähe. Schauen Sie bald wieder vorbei.",
    stepSense: "Erfassen",
    stepOffer: "Angebot",
    stepRedeem: "Einlösen",
    buildingTrail: "Ihre 15-Min.-Tour wird erstellt…",
    paymentComplete: "Zahlung abgeschlossen (simuliert)",
    cashbackCredit: "Cashback gutgeschrieben",
    localImpact: "Ihr lokaler Beitrag",
    payoneFeed: "Payone Live-Feed",
    offerHistory: "Letzte Angebote",
  },
} as const

export type TranslationKey = keyof typeof T.en
