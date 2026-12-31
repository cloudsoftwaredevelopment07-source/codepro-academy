import { describe, expect, it } from "vitest";
import { readableAuthError } from "@/lib/auth/errors";
import { originFromIncomingRequest } from "@/lib/auth/get-url";
import { isMissingRelationError } from "@/lib/auth/profile";
import { safeInternalPath } from "@/lib/auth/safe-next";
import {
  getPublicSupabasePublishableKey,
  getPublicSupabaseUrl,
} from "@/lib/supabase/env";

describe("H1 — Auth helpers, env bridge and unmigrated DB tolerance", () => {
  it("normaliza rutas internas seguras y rechaza open redirects", () => {
    expect(safeInternalPath("/aprender/m0/leccion-1")).toBe("/aprender/m0/leccion-1");
    expect(safeInternalPath("https://evil.example/phish")).toBe("/dashboard");
    expect(safeInternalPath("//evil.example")).toBe("/dashboard");
    expect(safeInternalPath("/\\evil.example")).toBe("/dashboard");
    expect(safeInternalPath(null, "/perfil")).toBe("/perfil");
  });

  it("construye el origin desde encabezados reenviados", () => {
    const req = new Request("http://127.0.0.1:3000/auth/callback?code=abc", {
      headers: {
        "x-forwarded-proto": "https",
        "x-forwarded-host": "codepro-academy.vercel.app",
      },
    });
    expect(originFromIncomingRequest(req)).toBe("https://codepro-academy.vercel.app");
  });

  it("detecta códigos de tabla aún no migrada en Postgres y PostgREST", () => {
    expect(isMissingRelationError({ code: "42P01" })).toBe(true);
    expect(isMissingRelationError({ code: "PGRST205" })).toBe(true);
    expect(
      isMissingRelationError({
        message: "Could not find the table 'public.profiles' in the schema cache",
      }),
    ).toBe(true);
    expect(isMissingRelationError({ code: "23505", message: "duplicate key" })).toBe(false);
  });

  it("traduce errores de autenticación a español claro", () => {
    expect(readableAuthError("access_denied")).toMatch(/cancelaste/i);
    expect(readableAuthError("invalid_credentials")).toMatch(/incorrectos/i);
    expect(readableAuthError("missing_code")).toMatch(/código/i);
  });

  it("resuelve el puente de variables NEXT_PUBLIC y fallback VITE", () => {
    expect(
      getPublicSupabaseUrl({
        VITE_SUPABASE_URL: "https://demo.supabase.co",
      }),
    ).toBe("https://demo.supabase.co");

    expect(
      getPublicSupabasePublishableKey({
        VITE_SUPABASE_ANON_KEY: "anon-legacy-key",
      }),
    ).toBe("anon-legacy-key");

    expect(
      getPublicSupabasePublishableKey({
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_new",
        VITE_SUPABASE_ANON_KEY: "anon-legacy-key",
      }),
    ).toBe("sb_publishable_new");
  });
});
