import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type SupabaseEnvKey =
  | 'VITE_SUPABASE_URL'
  | 'VITE_SUPABASE_PUBLISHABLE_KEY'

export interface SupabaseConfigStatus {
  configured: boolean
  missingKeys: SupabaseEnvKey[]
}

export interface SupabaseProjectMeta {
  url: string
  projectRef: string | null
  callbackUrl: string
  dashboardProvidersUrl: string | null
}

let supabaseClient: SupabaseClient | undefined

function readPublicEnvValue(key: SupabaseEnvKey): string {
  const raw =
    key === 'VITE_SUPABASE_URL'
      ? import.meta.env.VITE_SUPABASE_URL
      : import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  return typeof raw === 'string' ? raw.trim() : ''
}

export function getSupabaseConfigStatus(): SupabaseConfigStatus {
  const missingKeys: SupabaseEnvKey[] = []

  if (!readPublicEnvValue('VITE_SUPABASE_URL')) {
    missingKeys.push('VITE_SUPABASE_URL')
  }

  if (!readPublicEnvValue('VITE_SUPABASE_PUBLISHABLE_KEY')) {
    missingKeys.push('VITE_SUPABASE_PUBLISHABLE_KEY')
  }

  return {
    configured: missingKeys.length === 0,
    missingKeys,
  }
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfigStatus().configured
}

export function getSupabaseProjectMeta(): SupabaseProjectMeta {
  const url = readPublicEnvValue('VITE_SUPABASE_URL').replace(/\/+$/, '')
  const match = /^https:\/\/([a-z0-9-]+)\.supabase\.co$/i.exec(url)
  const projectRef = match ? match[1] : null

  return {
    url,
    projectRef,
    callbackUrl: url ? `${url}/auth/v1/callback` : '',
    dashboardProvidersUrl: projectRef
      ? `https://supabase.com/dashboard/project/${projectRef}/auth/providers`
      : null,
  }
}

export function getSupabaseClient(): SupabaseClient {
  if (supabaseClient) {
    return supabaseClient
  }

  const url = readPublicEnvValue('VITE_SUPABASE_URL')
  const publishableKey = readPublicEnvValue('VITE_SUPABASE_PUBLISHABLE_KEY')

  if (!url || !publishableKey) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY for the dedicated ROADIX Web project.',
    )
  }

  supabaseClient = createClient(url, publishableKey, {
    auth: {
      flowType: 'pkce',
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey: 'roadix-web-auth',
    },
  })

  return supabaseClient
}
