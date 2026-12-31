import {
  getPublicSupabasePublishableKey,
  getPublicSupabaseUrl,
  isSupabaseConfigured,
} from "@/lib/supabase/env";

export type ServiceStatus = "configured" | "missing_env";

export { getPublicSupabasePublishableKey, getPublicSupabaseUrl, isSupabaseConfigured };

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
