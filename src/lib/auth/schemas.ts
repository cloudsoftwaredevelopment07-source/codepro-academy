import { z } from "zod";

export const emailPasswordSchema = z.object({
  email: z.email("Escribe un correo válido."),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres."),
});

export const registerSchema = emailPasswordSchema.extend({
  fullName: z.string().min(2, "Escribe tu nombre completo."),
  birthYear: z.coerce
    .number()
    .int()
    .min(1920, "Indica un año de nacimiento válido.")
    .max(new Date().getFullYear(), "Indica un año de nacimiento válido."),
  consentAccepted: z.literal(true, {
    error: "Debes aceptar el consentimiento informado.",
  }),
  parentalAuthorization: z.boolean().optional(),
});

export const recoverSchema = z.object({
  email: z.email("Escribe un correo válido."),
});

export function ageFromBirthYear(birthYear: number, now = new Date()): number {
  return now.getFullYear() - birthYear;
}

export function canCreateAutonomousAccount(
  birthYear: number,
  parentalAuthorization: boolean,
  now = new Date(),
): { ok: true } | { ok: false; message: string } {
  const age = ageFromBirthYear(birthYear, now);
  if (age >= 16) {
    return { ok: true };
  }
  if (age >= 13 && parentalAuthorization) {
    return { ok: true };
  }
  return {
    ok: false,
    message:
      "Para crear una cuenta autónoma necesitas 16 años o más. Entre 13 y 15 años se requiere autorización de madre, padre o tutor, conforme a COPPA, GDPR-K y la Ley 787 de Nicaragua.",
  };
}
