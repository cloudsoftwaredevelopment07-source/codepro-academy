import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Escribe un correo electrónico válido."),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
});

export const registerSchema = loginSchema.extend({
  fullName: z.string().trim().min(2, "Escribe tu nombre completo."),
});

export const recoverSchema = z.object({
  email: z.email("Escribe un correo electrónico válido."),
});
