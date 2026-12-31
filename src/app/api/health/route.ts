import { NextResponse } from "next/server";
import {
  getOb3PrivateKey,
  getOnlineCompilerApiKey,
  getSupabaseSecretKey,
  getUpstashConfig,
  isSupabaseConfigured,
  serviceStatus,
} from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const body = {
    status: "ok",
    service: "codepro-academy",
    timestamp: new Date().toISOString(),
    services: {
      supabasePublic: serviceStatus(isSupabaseConfigured()),
      supabaseSecret: serviceStatus(Boolean(getSupabaseSecretKey())),
      onlineCompiler: serviceStatus(Boolean(getOnlineCompilerApiKey())),
      upstashRedis: serviceStatus(Boolean(getUpstashConfig())),
      ob3Issuer: serviceStatus(Boolean(getOb3PrivateKey())),
    },
  };

  return NextResponse.json(body);
}
