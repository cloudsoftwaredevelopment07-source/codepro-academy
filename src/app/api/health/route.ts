import { NextResponse } from "next/server";
import { isMissingRelationError } from "@/lib/auth/profile";
import {
  getOb3PrivateKey,
  getOnlineCompilerApiKey,
  getPublicSupabasePublishableKey,
  getPublicSupabaseUrl,
  getSupabaseSecretKey,
  getUpstashConfig,
  isSupabaseConfigured,
  serviceStatus,
} from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function tableReady(
  table: "profiles" | "tracks",
): Promise<boolean | "unknown"> {
  const admin = createAdminClient();
  const client = admin ?? (await createClient());
  if (!client) return "unknown";

  const { error } = await client.from(table).select("id").limit(1);
  if (!error) return true;
  if (isMissingRelationError(error)) return false;
  // RLS puede impedir la lectura anónima aunque la tabla exista.
  if (error.code === "42501" || /permission denied|row-level security/i.test(error.message)) {
    return true;
  }
  return "unknown";
}

export async function GET() {
  const supabaseUrlConfigured = getPublicSupabaseUrl().length > 0;
  const supabaseKeyConfigured = getPublicSupabasePublishableKey().length > 0;
  const secretKeyConfigured = Boolean(getSupabaseSecretKey());
  const onlineCompilerConfigured = Boolean(getOnlineCompilerApiKey());
  const upstashConfigured = Boolean(getUpstashConfig());
  const ob3KeyConfigured = Boolean(getOb3PrivateKey());

  const [profilesTableReady, curriculumTablesReady] = await Promise.all([
    tableReady("profiles"),
    tableReady("tracks"),
  ]);

  const body = {
    status: "ok",
    service: "codepro-academy",
    timestamp: new Date().toISOString(),
    supabaseUrlConfigured,
    supabaseKeyConfigured,
    secretKeyConfigured,
    onlineCompilerConfigured,
    upstashConfigured,
    ob3KeyConfigured,
    profilesTableReady,
    curriculumTablesReady,
    services: {
      supabasePublic: serviceStatus(isSupabaseConfigured()),
      supabaseSecret: serviceStatus(secretKeyConfigured),
      onlineCompiler: serviceStatus(onlineCompilerConfigured),
      upstashRedis: serviceStatus(upstashConfigured),
      ob3Issuer: serviceStatus(ob3KeyConfigured),
    },
  };

  return NextResponse.json(body);
}
