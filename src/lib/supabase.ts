import { createClient } from '@supabase/supabase-js'

const supabaseConfig = process.env.PUBLIC_SUPABASE_URL && process.env.PUBLIC_SUPABASE_ANON_KEY
  ? {
      url: process.env.PUBLIC_SUPABASE_URL,
      anonKey: process.env.PUBLIC_SUPABASE_ANON_KEY,
    }
  : null

export const hasSupabaseConfig = supabaseConfig !== null
export const supabase = supabaseConfig
  ? createClient(supabaseConfig.url, supabaseConfig.anonKey)
  : null
