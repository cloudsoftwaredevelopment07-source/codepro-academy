"use server";

import { redirect } from "next/navigation";
import { getRequestOrigin } from "@/lib/auth/get-url";
import { safeInternalPath } from "@/lib/auth/safe-next";
import { loginSchema, recoverSchema, registerSchema } from "@/lib/auth/schemas";
import { createClient } from "@/lib/supabase/server";

export type ActionState = {
  error?: string;
  notice?: string;
  redirectTo?: string;
};

function missingConfig(): ActionState {
  return {
    error:
      "La autenticación aún no está configurada en este entorno. Configura NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
  };
}

export async function registerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos del formulario." };
  }

  const supabase = await createClient();
  if (!supabase) return missingConfig();

  const origin = await getRequestOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
      data: {
        full_name: parsed.data.fullName,
        consent_accepted_at: new Date().toISOString(),
      },
    },
  });

  if (error) {
    return {
      error: error.message || "No pudimos crear tu cuenta. Revisa el correo o intenta de nuevo.",
    };
  }

  if (data.session) {
    return { redirectTo: "/dashboard" };
  }

  return {
    notice: "Cuenta creada. Revisa tu correo para confirmarla o inicia sesión con Google.",
  };
}

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa tu correo y contraseña." };
  }

  const supabase = await createClient();
  if (!supabase) return missingConfig();

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message || "Correo o contraseña incorrectos." };
  }

  const next = safeInternalPath(String(formData.get("next") ?? "/dashboard"));
  return { redirectTo: next };
}

export async function recoverAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = recoverSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Escribe un correo válido." };
  }

  const supabase = await createClient();
  if (!supabase) return missingConfig();

  const origin = await getRequestOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/perfil`,
  });

  if (error) {
    return { error: error.message || "No pudimos enviar el correo de recuperación." };
  }

  return {
    notice:
      "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.",
  };
}

export async function signInWithGoogleAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  if (!supabase) {
    redirect("/login?error=config");
  }

  const next = safeInternalPath(String(formData.get("next") ?? "/dashboard"));
  const origin = await getRequestOrigin();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      scopes: "openid email profile",
      queryParams: {
        access_type: "offline",
        prompt: "select_account",
      },
    },
  });

  if (error || !data.url) {
    redirect(`/login?error=${encodeURIComponent(error?.message ?? "google")}`);
  }

  redirect(data.url);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/");
}
