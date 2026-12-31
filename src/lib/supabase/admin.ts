import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseSecretKey } from "@/lib/env";
import { getPublicSupabaseUrl } from "@/lib/supabase/env";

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
