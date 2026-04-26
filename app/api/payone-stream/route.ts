import merchantsData from "@/data/merchants.json"
import type { Merchant } from "@/lib/types"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MERCHANTS = merchantsData as Merchant[]

function randomMerchant(): Merchant {
  return MERCHANTS[Math.floor(Math.random() * MERCHANTS.length)]
}

function randomTxCount(): number {
  return Math.floor(Math.random() * 5) + 1
}

function encode(data: object): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(data)}\n\n`)
}

/** Emits one simulated Payone tx event every 3-6 seconds, indefinitely. */
export async function GET() {
  const stream = new ReadableStream({
    async start(controller) {
      // Send an initial heartbeat so the browser knows the stream opened
      controller.enqueue(encode({ type: "heartbeat", ts: Date.now() }))

      // eslint-disable-next-line no-constant-condition
      while (true) {
        const delay = 3000 + Math.random() * 3000
        await new Promise((r) => setTimeout(r, delay))

        const merchant = randomMerchant()
        const txCount = randomTxCount()

        try {
          controller.enqueue(
            encode({
              type: "tx",
              merchant_id: merchant.id,
              merchant_name: merchant.name,
              merchant_emoji: merchant.emoji,
              tx_count: txCount,
              ts: Date.now(),
            })
          )
        } catch {
          // Client disconnected
          break
        }
      }
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  })
}
