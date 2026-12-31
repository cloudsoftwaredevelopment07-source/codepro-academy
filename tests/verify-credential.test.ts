/**
 * @vitest-environment node
 */
import { describe, expect, it } from "vitest";
import { lookupPublicCredential } from "@/lib/credentials/registry";

describe("verificación pública de credenciales", () => {
  it("firma y verifica la credencial de demostración", async () => {
    const result = await lookupPublicCredential("CP-DEMO-M0");
    expect(result.status).toBe("active");
    expect(result.signatureValid).toBe(true);
    expect(result.credential?.validFrom).toBe("2026-12-31T00:00:00Z");
  });

  it("marca como no encontrada un código inexistente", async () => {
    const result = await lookupPublicCredential("NO-EXISTE");
    expect(result.status).toBe("not_found");
  });
});
