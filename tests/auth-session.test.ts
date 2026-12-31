import { afterEach, describe, expect, it } from "vitest";
import { readableAuthError } from "@/lib/auth/errors";
import { safeInternalPath } from "@/lib/auth/safe-next";
import { isMissingRelationError } from "@/lib/auth/profile";
import {
  getPublicSupabasePublishableKey,
  getPublicSupabaseUrl,
} from "@/lib/supabase/env";

const ORIGINAL = { ...process.env };

afterEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = ORIGINAL.NEXT_PUBLIC_SUPABASE_URL;
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = ORIGINAL.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = ORIGINAL.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  process.env.VITE_SUPABASE_URL = ORIGINAL.VITE_SUPABASE_URL;
  process.env.VITE_SUPABASE_ANON_KEY = ORIGINAL.VITE_SUPABASE_ANON_KEY;
});

describe("rutas internas posteriores al login", () => {
  it("acepta solo rutas relativas internas", () => {
    expect(safeInternalPath("/aprender")).toBe("/aprender");
    expect(safeInternalPath("https://evil.example")).toBe("/dashboard");
    expect(safeInternalPath("//evil.example")).toBe("/dashboard");
    expect(safeInternalPath("/\\evil")).toBe("/dashboard");
  });
});

describe("mensajes de autenticación", () => {
  it("traduce el fallo de callback a un texto visible", () => {
    expect(readableAuthError("callback")).toMatch(/inicio de sesión/i);
    expect(readableAuthError("access_denied")).toMatch(/Google/);
  });
});

describe("tablas ausentes", () => {
  it("reconoce 42P01 y PGRST205", () => {
    expect(isMissingRelationError({ code: "42P01" })).toBe(true);
    expect(isMissingRelationError({ code: "PGRST205" })).toBe(true);
    expect(isMissingRelationError({ code: "42501" })).toBe(false);
  });
});

describe("variables públicas de Supabase", () => {
  it("cae a VITE_SUPABASE_* cuando faltan las NEXT_PUBLIC_*", () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    process.env.VITE_SUPABASE_URL = "https://example.supabase.co";
    process.env.VITE_SUPABASE_ANON_KEY = "anon-key";
    expect(getPublicSupabaseUrl()).toBe("https://example.supabase.co");
    expect(getPublicSupabasePublishableKey()).toBe("anon-key");
  });
});
