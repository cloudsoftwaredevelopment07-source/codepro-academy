import { describe, expect, it } from "vitest";
import {
  ageFromBirthYear,
  canCreateAutonomousAccount,
  emailPasswordSchema,
  registerSchema,
} from "@/lib/auth/schemas";

describe("ayudantes de autenticación", () => {
  it("calcula la edad a partir del año de nacimiento", () => {
    expect(ageFromBirthYear(2010, new Date("2026-12-31"))).toBe(16);
  });

  it("permite cuenta autónoma desde los 16 años", () => {
    expect(canCreateAutonomousAccount(2010, false, new Date("2026-06-01")).ok).toBe(true);
  });

  it("exige autorización parental entre 13 y 15 años", () => {
    const denied = canCreateAutonomousAccount(2012, false, new Date("2026-06-01"));
    expect(denied.ok).toBe(false);
    const allowed = canCreateAutonomousAccount(2012, true, new Date("2026-06-01"));
    expect(allowed.ok).toBe(true);
  });

  it("rechaza correos inválidos", () => {
    const parsed = emailPasswordSchema.safeParse({
      email: "no-es-correo",
      password: "12345678",
    });
    expect(parsed.success).toBe(false);
  });

  it("exige consentimiento en el registro", () => {
    const parsed = registerSchema.safeParse({
      email: "ana@example.com",
      password: "clave-segura",
      fullName: "Ana Pérez",
      birthYear: 2000,
      consentAccepted: false,
    });
    expect(parsed.success).toBe(false);
  });
});
