export type ServiceStatus = "configured" | "missing_env";

export function getPublicSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
}

export function getPublicSupabasePublishableKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
}

export function isSupabaseConfigured(): boolean {
  return getPublicSupabaseUrl().length > 0 && getPublicSupabasePublishableKey().length > 0;
}

export function getSupabaseSecretKey(): string | undefined {
  const value = process.env.SUPABASE_SECRET_KEY;
  return value && value.length > 0 ? value : undefined;
}

export function getOnlineCompilerApiKey(): string | undefined {
  const value = process.env.ONLINECOMPILER_API_KEY;
  return value && value.length > 0 ? value : undefined;
}

export function getUpstashConfig(): { url: string; token: string } | undefined {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return undefined;
  return { url, token };
}

export function getOb3PrivateKey(): string | undefined {
  const value = process.env.OB3_ISSUER_PRIVATE_KEY_ED25519;
  return value && value.length > 0 ? value : undefined;
}

export function getOb3PublicKey(): string | undefined {
  const value = process.env.OB3_ISSUER_PUBLIC_KEY_ED25519;
  return value && value.length > 0 ? value : undefined;
}

export function serviceStatus(configured: boolean): ServiceStatus {
  return configured ? "configured" : "missing_env";
}
