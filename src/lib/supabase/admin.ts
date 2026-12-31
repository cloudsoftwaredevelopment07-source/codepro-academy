import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getPublicSupabaseUrl, getSupabaseSecretKey } from "@/lib/env";

let adminClient: SupabaseClient | null = null;

export function createAdminClient(): SupabaseClient | null {
  const url = getPublicSupabaseUrl();
  const secret = getSupabaseSecretKey();
  if (!url || !secret) {
    return null;
  }

  if (!adminClient) {
    adminClient = createClient(url, secret, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return adminClient;
}
