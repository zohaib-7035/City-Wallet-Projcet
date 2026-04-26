# 🏙️ City Wallet

> **Hyperpersonalized offers for anyone, anywhere — generated in real time.**
> Built for the **DSV-Gruppe + MIT Club of Germany · Hacknation Challenge**

[![Next.js](https://img.shields.io/badge/Next.js-15.5-black?logo=next.js)](https://nextjs.org)
[![Gemini](https://img.shields.io/badge/Gemini-1.5%20Flash-blue?logo=google)](https://ai.google.dev)
[![WebLLM](https://img.shields.io/badge/WebLLM-On--Device%20AI-purple)](https://webllm.mlc.ai)
[![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38bdf8?logo=tailwindcss)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 🎯 What Is City Wallet?

Mia is 28, walking through Stuttgart's old town on a Tuesday lunch break — twelve minutes to spare, slightly cold, phone in hand. Eighty metres away there's a café that has been quiet all morning. The gap between that person and that perfect offer has never been closed.

**Until now.**

City Wallet is an end-to-end AI-powered city wallet that:
- Detects the most relevant local offer for a user in real time
- Generates it dynamically using Generative UI (not a static coupon)
- Makes it redeemable through a full simulated checkout
- Gives merchants a live supply-side dashboard

---

## ✨ Key Features

### 🧠 Two AI Modes
| Mode | How |
|---|---|
| **Cloud (Gemini 1.5 Flash)** | Streams the offer token-by-token via SSE — you watch it type itself out live |
| **On-Device (WebLLM + Phi-3)** | Runs entirely in the browser via WebGPU — zero data leaves the device |

### 🌦️ Context Sensing Layer
Reads four live signals simultaneously:
- **Weather** — OpenWeatherMap API (temperature, condition) · `LIVE`
- **Time of day** — system clock · `LIVE`
- **City events** — Eventbrite API · `LIVE` or `FIXTURE`
- **Payone transaction density** — simulated SSE feed · `SIM`

### 🪄 Streaming Generative UI
The offer card assembles token-by-token — title first, body next, discount badge last. Built at runtime, never retrieved from a database.

### 🚶‍♀️ Stadt-Trail — Multi-Merchant Journey
Not one offer — a 3-stop, 15-minute itinerary. Gemini writes a narrative connecting three merchants with walk times and individual offers.

### 🗺️ Mia Live Simulation
An autonomous walking simulation of Mia through Stuttgart. As she crosses merchant geofences, offers fire automatically — no human input.

### 🔐 GDPR by Architecture
- On-device mode: zero bytes upstream
- Cloud mode: only anonymous context tags sent (no raw location, no device ID)
- Explicit GDPR panel shows exactly what was and was not sent

### ✅ Full Redemption Loop
`POST /api/redeem` → dynamic token → merchant pastes/scans → `POST /api/validate-token` → confirmed. No stubs.

### 📊 Merchant Dashboard
- Live Payone SSE transaction ticker
- Offer history with accept rates
- **What-If Simulator** — drag discount/demand/hour sliders, see predicted uplift instantly
- AI offer preview generation

### 📱 PWA
Installable on mobile, works offline, last context cached locally.

---

## 🗂️ Project Structure

```
city-wallet/
├── app/
│   ├── page.tsx                  # Landing page
│   ├── wallet/page.tsx           # Consumer wallet
│   ├── merchant/page.tsx         # Merchant dashboard
│   ├── merchant/validate/page.tsx# Token validation
│   ├── mia/page.tsx              # Mia Live simulation
│   ├── pitch/page.tsx            # Judge self-scorecard
│   ├── demo/page.tsx             # Demo director
│   └── api/                      # All API routes (SSE, AI, tokens)
├── components/
│   ├── offer/                    # OfferCard, StreamingOfferCard
│   ├── wallet/                   # Context panel, GDPR, Trail, Skyline
│   ├── merchant/                 # Dashboard, WhatIf, Payone ticker
│   ├── mia/                      # MiaMap, MiaHUD, MiaController
│   ├── checkout/                 # Checkout, Wero card, Local impact
│   └── ui/                       # Shared UI components
├── lib/
│   ├── offerGenerator.ts         # Gemini offer generation + fallback
│   ├── streamingOfferClient.ts   # SSE consumer + partial-json parser
│   ├── onDeviceLLM.ts            # WebLLM wrapper (Phi-3 via WebGPU)
│   ├── trailGenerator.ts         # Stadt-Trail multi-merchant logic
│   ├── miaSim.ts                 # Mia Live simulation engine
│   ├── tokenManager.ts           # Redemption token store
│   ├── counterfactual.ts         # What-If heuristic model
│   └── i18n.ts                   # DE/EN language toggle
└── data/
    ├── merchants.json            # Stuttgart merchant data
    └── cityConfig.json           # City-level configuration
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A Gemini API key (free at [aistudio.google.com](https://aistudio.google.com))
- OpenWeatherMap API key (free tier)

### Installation

```bash
git clone https://github.com/zohaib-7035/City-Wallet-Projcet.git
cd City-Wallet-Projcet
npm install
```

### Environment Variables

Copy the example file and fill in your keys:

```bash
cp .env.local.example .env.local
```

```env
GEMINI_API_KEY=your_gemini_key
OPENWEATHER_API_KEY=your_openweather_key
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key   # optional
EVENTBRITE_API_KEY=your_eventbrite_key                  # optional
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url              # optional
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key         # optional
```

> The app works without Google Maps (falls back to OpenStreetMap), without Eventbrite (uses fixture events), and without Supabase (uses in-memory demo data).

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔑 API Routes

| Endpoint | Method | Description |
|---|---|---|
| `/api/context` | GET | Composite context — weather, time, events, demand |
| `/api/generate-offer-stream` | GET (SSE) | Streams Gemini offer tokens |
| `/api/generate-trail` | POST | Generates 3-stop Stadt-Trail |
| `/api/redeem` | POST | Creates dynamic redemption token |
| `/api/validate-token` | POST | Validates token — merchant side |
| `/api/payone-stream` | GET (SSE) | Simulated Payone transaction stream |
| `/api/merchant-stats` | GET | Offer performance stats |
| `/api/merchant-offers` | GET | Offer history table |
| `/api/events` | GET | Nearby city events |
| `/api/live-counters` | GET | Live aggregate counters for scorecard |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15.5 + React 18 + TypeScript |
| Styling | Tailwind CSS + Framer Motion |
| Cloud AI | Google Gemini 1.5 Flash (streaming) |
| On-Device AI | @mlc-ai/web-llm — Phi-3 via WebGPU |
| Streaming | Server-Sent Events (SSE) |
| Maps | Google Maps API / OpenStreetMap fallback |
| Database | Supabase (optional) + in-memory fallback |
| PWA | Web App Manifest + Service Worker |
| i18n | Custom DE/EN toggle |

---

## 📋 Pages

| URL | What it is |
|---|---|
| `/` | Landing page |
| `/wallet` | Consumer wallet — context, offer, trail, checkout |
| `/merchant` | Merchant dashboard — stats, live feed, what-if |
| `/merchant/validate` | Merchant token scanner |
| `/mia` | Mia Live autonomous simulation |
| `/demo` | Demo director — manual + auto-pilot modes |
| `/pitch` | Judge self-scorecard with live counters |

---

## 🏆 Hackathon Criteria

| Criterion | Status |
|---|---|
| Real context in action | ✅ Live weather + time + events + Payone SSE |
| 3-second comprehension | ✅ Discount badge top-right, streamed GenUI |
| Full loop closed | ✅ Context → generate → claim → validate |
| Merchant supply side | ✅ Dashboard + What-If + history table |
| GDPR / Privacy | ✅ On-device mode + explicit GDPR panel |
| UX design quality | ✅ Streaming card, skyline, trail map |
| Hackathon honesty | ✅ LIVE/SIM/FIXTURE badges throughout |
| On-device SLM | ✅ WebLLM + Phi-3 in browser |
| Streaming GenUI | ✅ Token-by-token Framer Motion assembly |
| Multi-merchant trail | ✅ Stadt-Trail 3-stop itinerary |
| Mia Live simulation | ✅ Autonomous geofence-triggered offers |

---

## 👤 Author

**Zohaib Shahid**
- GitHub: [@zohaib-7035](https://github.com/zohaib-7035)
- Email: zohaibshahid7035@gmail.com

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

*Built with ❤️ for the DSV-Gruppe + MIT Club of Germany · Hacknation Challenge*
