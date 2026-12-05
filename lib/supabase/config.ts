/** Public Supabase settings. Safe for the browser (protected by RLS). Never put the service-role key here. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** When Supabase is not configured the app runs in local "trial mode" (data stays in this browser). */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
