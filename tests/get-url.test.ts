import { afterEach, describe, expect, it } from "vitest";
import { getURL, getURLOrigin } from "@/lib/auth/get-url";

const ORIGINAL = { ...process.env };

afterEach(() => {
  process.env.NEXT_PUBLIC_SITE_URL = ORIGINAL.NEXT_PUBLIC_SITE_URL;
  process.env.NEXT_PUBLIC_VERCEL_BRANCH_URL = ORIGINAL.NEXT_PUBLIC_VERCEL_BRANCH_URL;
  process.env.NEXT_PUBLIC_VERCEL_URL = ORIGINAL.NEXT_PUBLIC_VERCEL_URL;
});

describe("getURL", () => {
  it("prioriza NEXT_PUBLIC_SITE_URL y normaliza la barra final", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://academia.example";
    process.env.NEXT_PUBLIC_VERCEL_BRANCH_URL = "rama.vercel.app";
    process.env.NEXT_PUBLIC_VERCEL_URL = "prod.vercel.app";
    expect(getURL()).toBe("https://academia.example/");
    expect(getURLOrigin()).toBe("https://academia.example");
  });

  it("usa la URL de rama de Vercel cuando no hay sitio explícito", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    process.env.NEXT_PUBLIC_VERCEL_BRANCH_URL = "preview.vercel.app";
    delete process.env.NEXT_PUBLIC_VERCEL_URL;
    expect(getURL()).toBe("https://preview.vercel.app/");
  });

  it("cae a localhost cuando no hay variables", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.NEXT_PUBLIC_VERCEL_BRANCH_URL;
    delete process.env.NEXT_PUBLIC_VERCEL_URL;
    expect(getURL()).toBe("http://localhost:3000/");
  });
});
