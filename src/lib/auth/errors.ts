const ERROR_MESSAGES: Record<string, string> = {
  callback:
    "No pudimos completar el inicio de sesión. El enlace de retorno expiró o la sesión no se pudo intercambiar. Inténtalo de nuevo.",
  config:
    "La autenticación aún no está configurada en este entorno. Faltan la URL y la clave pública de Supabase.",
  google:
    "No pudimos iniciar sesión con Google. Revisa la configuración de OAuth e inténtalo de nuevo.",
  missing_code:
    "El retorno de autenticación no incluyó un código de sesión válido. Vuelve a intentarlo.",
  access_denied: "Cancelaste el inicio de sesión con Google o el proveedor rechazó el acceso.",
  invalid_credentials: "Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.",
  otp_expired: "El enlace de confirmación o recuperación expiró. Solicita uno nuevo.",
};

export function readableAuthError(
  error: string | null | undefined,
  description?: string | null,
): string | null {
  if (!error && !description) return null;
  if (description && description.trim().length > 0) {
    const mapped = error ? ERROR_MESSAGES[error] : undefined;
    return mapped ? `${mapped} (${description})` : description;
  }
  if (!error) return null;
  return ERROR_MESSAGES[error] ?? error;
}

export function loginErrorPath(message: string): string {
  return `/login?error=${encodeURIComponent(message)}`;
}
