import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /** Reduces server-bundle oddities with the Gemini SDK (missing chunk / 611.js after stale .next). */
  serverExternalPackages: ["@google/generative-ai"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "openweathermap.org" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
}

export default nextConfig
