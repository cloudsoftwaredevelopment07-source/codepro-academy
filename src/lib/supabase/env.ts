export function getPublicSupabaseUrl(
  env: Record<string, string | undefined> = process.env,
): string {
  return env.NEXT_PUBLIC_SUPABASE_URL ?? env.VITE_SUPABASE_URL ?? "";
}

export function getPublicSupabasePublishableKey(
  env: Record<string, string | undefined> = process.env,
): string {
  return (
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    env.VITE_SUPABASE_ANON_KEY ??
    ""
  );
}

export function isSupabaseConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return (
    getPublicSupabaseUrl(env).length > 0 && getPublicSupabasePublishableKey(env).length > 0
  );
}
