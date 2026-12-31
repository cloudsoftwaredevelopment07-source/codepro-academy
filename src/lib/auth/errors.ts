const ERROR_MESSAGES: Record<string, string> = {
  callback:
    "No pudimos completar el inicio de sesión. El enlace de retorno expiró o las cookies de sesión no se guardaron. Inténtalo de nuevo.",
  config:
    "La autenticación aún no está configurada. Faltan la URL y la clave pública de Supabase.",
  google: "No pudimos iniciar sesión con Google. Revisa la configuración de OAuth e inténtalo de nuevo.",
  missing_code:
    "El retorno de autenticación no incluyó un código de sesión. Vuelve a entrar con Google o con tu correo.",
  access_denied: "Cancelaste el acceso con Google o el proveedor rechazó la solicitud.",
  otp_expired: "El enlace de confirmación o recuperación expiró. Solicita uno nuevo.",
};

export function readableAuthError(
  error: string | null | undefined,
  description?: string | null,
): string | null {
  if (!error && !description) return null;
  if (description && description.trim().length > 0) {
    const mapped = error ? ERROR_MESSAGES[error] : undefined;
    return mapped ? `${mapped} Detalle: ${description}` : description;
  }
  if (!error) return null;
  return ERROR_MESSAGES[error] ?? error;
}

export function loginErrorPath(message: string): string {
  return `/login?error=${encodeURIComponent(message)}`;
}
