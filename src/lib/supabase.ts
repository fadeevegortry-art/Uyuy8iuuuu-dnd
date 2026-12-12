import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const LS_URL = 'dndc.supabase.url'
const LS_KEY = 'dndc.supabase.anonkey'

export function getSavedConfig(): { url: string; anonKey: string } | null {
  const url = localStorage.getItem(LS_URL)
  const anonKey = localStorage.getItem(LS_KEY)
  if (!url || !anonKey) {
    const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
    const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
    if (envUrl && envKey) return { url: envUrl, anonKey: envKey }
    return null
  }
  return { url, anonKey }
}

export function saveConfig(url: string, anonKey: string) {
  localStorage.setItem(LS_URL, url.trim().replace(/\/+$/, ''))
  localStorage.setItem(LS_KEY, anonKey.trim())
  client = null
}

let client: SupabaseClient | null = null

export function supabase(): SupabaseClient | null {
  const config = getSavedConfig()
  if (!config) return null
  if (!client) {
    try {
      client = createClient(config.url, config.anonKey, {
        realtime: { params: { eventsPerSecond: 5 } },
      })
    } catch {
      return null
    }
  }
  return client
}

export function clearClient() {
  client = null
}
