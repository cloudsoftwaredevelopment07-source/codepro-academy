import { createBrowserClient } from "@supabase/ssr";
import {
  getPublicSupabasePublishableKey,
  getPublicSupabaseUrl,
  isSupabaseConfigured,
} from "@/lib/supabase/env";

export function createClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  return createBrowserClient(
    getPublicSupabaseUrl(),
    getPublicSupabasePublishableKey(),
  );
}
