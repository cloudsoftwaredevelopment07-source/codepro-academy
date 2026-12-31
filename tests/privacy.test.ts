import { describe, expect, it } from "vitest";
import { anonymizeProfile, buildPrivacyExport } from "@/lib/privacy/export-data";

describe("privacidad", () => {
  it("exporta perfil, progreso, entregas y credenciales", () => {
    const exported = buildPrivacyExport({
      profile: { id: "u1", full_name: "Ana" },
      progress: [{ lesson_id: "l1" }],
      submissions: [{ id: "s1" }],
      credentials: [{ verification_code: "X" }],
    });
    expect(exported.profile?.full_name).toBe("Ana");
    expect(exported.progress).toHaveLength(1);
    expect(exported.submissions).toHaveLength(1);
    expect(exported.credentials).toHaveLength(1);
  });

  it("anonimiza datos personales", () => {
    const anon = anonymizeProfile({
      id: "u1",
      full_name: "Ana Pérez",
      birth_year: 2000,
    });
    expect(anon.full_name).toBe("Cuenta eliminada");
    expect(anon.birth_year).toBeNull();
  });
});
