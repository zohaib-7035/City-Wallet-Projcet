import { createClient, type SupabaseClient } from "@supabase/supabase-js"

/**
 * Service-role client — import ONLY from server-side code (Route Handlers, Server Actions).
 * Used for inserts that should not depend on anon RLS (e.g. simulated Wero cashback logs).
 */
let serviceClient: SupabaseClient | null = null

export function getSupabaseServiceRole(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  if (!serviceClient) {
    serviceClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return serviceClient
}
