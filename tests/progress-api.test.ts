import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth/require-user", () => ({
  getOptionalUser: vi.fn(async () => ({ id: "local-demo-user", email: "demo@codepro.local" })),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => null),
}));

import { POST } from "@/app/api/progress/route";

describe("persistencia de progreso", () => {
  it("acepta una predicción PRIMM y responde persistencia local sin Supabase", async () => {
    const response = await POST(
      new Request("http://localhost/api/progress", {
        method: "POST",
        body: JSON.stringify({
          lessonId: "les-m0-1",
          primmStage: "predict",
          predictionText: "Imprimirá los pasos en orden.",
        }),
      }),
    );
    expect(response.status).toBe(200);
    const payload: unknown = await response.json();
    expect(payload).toEqual({ ok: true, persisted: "local" });
  });
});
