import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    // Return a dummy client that won't throw during initialization
    return {
      auth: {
        getUser: async () => ({ data: { user: null }, error: { message: 'No credentials' } }),
        signOut: async () => ({ error: null }),
        signUp: async () => ({ data: null, error: { message: 'No credentials' } }),
        signInWithPassword: async () => ({ data: null, error: { message: 'No credentials' } }),
      },
      from: () => ({
        select: () => ({ data: null, error: { message: 'No credentials' } }),
        insert: async () => ({ data: null, error: { message: 'No credentials' } }),
        delete: () => ({ eq: () => ({ data: null, error: { message: 'No credentials' } }) }),
      }),
    } as any
  }

  return createBrowserClient(url, key)
}
